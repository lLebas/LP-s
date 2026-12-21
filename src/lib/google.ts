import "server-only";
import { agenda } from "@/content/agenda";

/**
 * Google Agenda via OAuth (refresh token da conta da Dra. Beatriz).
 * Sem GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET / GOOGLE_REFRESH_TOKEN, nada aqui é chamado.
 */

const API = "https://www.googleapis.com/calendar/v3";
const TIMEOUT = 10_000;

export type Ocupado = { start: string; end: string };

export function googleConfigurado(): boolean {
  return Boolean(
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET && process.env.GOOGLE_REFRESH_TOKEN,
  );
}

function calendarId(): string {
  return process.env.GOOGLE_CALENDAR_ID || "primary";
}

let cache: { token: string; expiraEm: number } | null = null;

async function accessToken(): Promise<string> {
  if (cache && cache.expiraEm > Date.now() + 60_000) return cache.token;

  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID ?? "",
      client_secret: process.env.GOOGLE_CLIENT_SECRET ?? "",
      refresh_token: process.env.GOOGLE_REFRESH_TOKEN ?? "",
      grant_type: "refresh_token",
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT),
  });
  if (!res.ok) throw new Error(`Google OAuth ${res.status}: ${await res.text()}`);
  const json = (await res.json()) as { access_token: string; expires_in: number };
  cache = { token: json.access_token, expiraEm: Date.now() + json.expires_in * 1000 };
  return json.access_token;
}

async function google<T>(caminho: string, init: RequestInit = {}): Promise<T> {
  const token = await accessToken();
  const res = await fetch(`${API}${caminho}`, {
    ...init,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", ...init.headers },
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT),
  });
  if (!res.ok) throw new Error(`Google Calendar ${res.status} ${caminho}: ${await res.text()}`);
  return (await res.json()) as T;
}

/** Intervalos ocupados na agenda entre timeMin e timeMax. */
export async function ocupados(timeMin: string, timeMax: string): Promise<Ocupado[]> {
  const id = calendarId();
  const json = await google<{
    calendars: Record<string, { busy?: Ocupado[]; errors?: { reason: string }[] }>;
  }>("/freeBusy", {
    method: "POST",
    body: JSON.stringify({ timeMin, timeMax, timeZone: agenda.fusoNome, items: [{ id }] }),
  });
  const cal = json.calendars[id] ?? Object.values(json.calendars)[0];
  if (cal?.errors?.length) throw new Error(`freeBusy: ${cal.errors.map((e) => e.reason).join(", ")}`);
  return cal?.busy ?? [];
}

type EventoGoogle = {
  id: string;
  description?: string;
  hangoutLink?: string;
  conferenceData?: { entryPoints?: { entryPointType: string; uri: string }[] };
};

export async function criarEvento(params: {
  titulo: string;
  descricao: string;
  inicio: string;
  fim: string;
  emailPaciente?: string;
}): Promise<{ id: string; meet: string | null }> {
  const convidar = Boolean(params.emailPaciente) && process.env.CONVIDAR_PACIENTE !== "false";
  const query = new URLSearchParams({
    conferenceDataVersion: "1",
    sendUpdates: convidar ? "all" : "none",
  });

  const evento = await google<EventoGoogle>(`/calendars/${encodeURIComponent(calendarId())}/events?${query}`, {
    method: "POST",
    body: JSON.stringify({
      summary: params.titulo,
      description: params.descricao,
      start: { dateTime: params.inicio, timeZone: agenda.fusoNome },
      end: { dateTime: params.fim, timeZone: agenda.fusoNome },
      attendees: convidar ? [{ email: params.emailPaciente }] : undefined,
      conferenceData: {
        createRequest: {
          requestId: `lead-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
          conferenceSolutionKey: { type: "hangoutsMeet" },
        },
      },
      reminders: { useDefault: false, overrides: [{ method: "popup", minutes: 30 }] },
    }),
  });

  const meet =
    evento.hangoutLink ??
    evento.conferenceData?.entryPoints?.find((e) => e.entryPointType === "video")?.uri ??
    null;
  return { id: evento.id, meet };
}

/** Acrescenta um texto ao fim da descrição do evento. */
export async function anotarNoEvento(eventoId: string, texto: string): Promise<void> {
  const caminho = `/calendars/${encodeURIComponent(calendarId())}/events/${encodeURIComponent(eventoId)}`;
  const evento = await google<EventoGoogle>(caminho);
  const descricao = [texto, evento.description ?? ""].filter(Boolean).join("\n\n");
  await google<EventoGoogle>(`${caminho}?sendUpdates=none`, {
    method: "PATCH",
    body: JSON.stringify({ description: descricao }),
  });
}
