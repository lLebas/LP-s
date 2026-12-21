import "server-only";

/**
 * Evolution API (WhatsApp). Sem EVOLUTION_API_URL / EVOLUTION_API_KEY / EVOLUTION_INSTANCE,
 * as mensagens só aparecem no console (modo de teste).
 */

const TIMEOUT = 20_000;

function config() {
  const url = process.env.EVOLUTION_API_URL?.replace(/\/+$/, "");
  const apikey = process.env.EVOLUTION_API_KEY;
  const instancia = process.env.EVOLUTION_INSTANCE;
  return url && apikey && instancia ? { url, apikey, instancia } : null;
}

export function destino(): string {
  return (process.env.WHATSAPP_DESTINO || "").replace(/\D/g, "");
}

async function post(rota: "sendText" | "sendMedia", body: Record<string, unknown>): Promise<void> {
  const cfg = config();
  if (!cfg) {
    const resumo = { ...body };
    if (typeof resumo.media === "string") resumo.media = `<base64 ${resumo.media.length} chars>`;
    console.log(`[evolution:simulado] ${rota}`, JSON.stringify(resumo, null, 2));
    return;
  }

  if (!body.number) throw new Error("WHATSAPP_DESTINO não configurado");

  const res = await fetch(`${cfg.url}/message/${rota}/${encodeURIComponent(cfg.instancia)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", apikey: cfg.apikey },
    body: JSON.stringify(body),
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT),
  });
  if (!res.ok) throw new Error(`Evolution ${rota} ${res.status}: ${await res.text()}`);
}

export async function enviarTexto(texto: string, numero = destino()): Promise<void> {
  await post("sendText", { number: numero, text: texto });
}

export async function enviarPdf(params: {
  base64: string;
  fileName: string;
  caption: string;
  numero?: string;
}): Promise<void> {
  const numero = params.numero ?? destino();
  await post("sendMedia", {
    number: numero,
    mediatype: "document",
    mimetype: "application/pdf",
    caption: params.caption,
    media: params.base64,
    fileName: params.fileName,
  });
}
