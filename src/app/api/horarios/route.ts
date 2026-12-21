import { NextResponse, type NextRequest } from "next/server";
import { conflita, intervaloDoDia, proximosDias, slotsDoDia } from "@/lib/agenda";
import { googleConfigurado, ocupados } from "@/lib/google";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const data = req.nextUrl.searchParams.get("data") ?? "";
  const semCache = { headers: { "Cache-Control": "no-store" } };

  if (!/^\d{4}-\d{2}-\d{2}$/.test(data) || !proximosDias().includes(data)) {
    return NextResponse.json({ data, slots: [] }, semCache);
  }

  let slots = slotsDoDia(data);

  if (googleConfigurado()) {
    try {
      const { timeMin, timeMax } = intervaloDoDia(data);
      const busy = await ocupados(timeMin, timeMax);
      slots = slots.filter((s) => !busy.some((b) => conflita(s, b)));
    } catch (erro) {
      // Agenda fora do ar não pode esconder os horários: mostra tudo e loga.
      console.error("[horarios] freeBusy falhou:", erro);
    }
  }

  return NextResponse.json(
    { data, slots: slots.map(({ hora, bloco }) => ({ hora, bloco })) },
    semCache,
  );
}
