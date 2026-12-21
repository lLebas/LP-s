import { NextResponse } from "next/server";
import { leadApiSchema } from "@/lib/schemas";
import { conflita, fimISO, inicioISO, rotuloCompleto, slotPermitido } from "@/lib/agenda";
import { criarEvento, googleConfigurado, ocupados } from "@/lib/google";
import { enviarTexto } from "@/lib/evolution";
import { descreverOrigem, linkWhatsapp, mascaraWhatsapp, nomeProcedimento } from "@/lib/format";
import { agenda } from "@/content/agenda";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  let corpo: unknown;
  try {
    corpo = await req.json();
  } catch {
    return NextResponse.json({ ok: false, erro: "JSON inválido" }, { status: 400 });
  }

  // Honeypot: robô preencheu o campo escondido → finge que deu certo.
  if (corpo && typeof corpo === "object" && "site" in corpo && String((corpo as { site?: unknown }).site ?? "").trim()) {
    return NextResponse.json({ ok: true, eventoId: null, meet: null });
  }

  const parsed = leadApiSchema.safeParse(corpo);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, erro: "Dados inválidos", campos: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }
  const lead = parsed.data;

  if (!slotPermitido(lead.data, lead.hora)) {
    return NextResponse.json(
      { ok: false, erro: "Horário indisponível", motivo: "slot-invalido" },
      { status: 409 },
    );
  }

  const inicio = inicioISO(lead.data, lead.hora);
  const fim = fimISO(lead.data, lead.hora);
  const call = rotuloCompleto(lead.data, lead.hora);
  const whatsapp = mascaraWhatsapp(lead.whatsapp);
  const wa = linkWhatsapp(lead.whatsapp);
  const interesse = nomeProcedimento(lead.procedimento);
  const origem = descreverOrigem(lead.origem);

  // ── 1. Google Agenda ─────────────────────────────────────
  let eventoId: string | null = null;
  let meet: string | null = null;
  let avisoAgenda = "agenda não configurada: marcar manualmente";

  if (googleConfigurado()) {
    try {
      const busy = await ocupados(inicio, fim);
      if (busy.some((b) => conflita({ inicio, fim }, b))) {
        return NextResponse.json(
          { ok: false, erro: "Horário ocupado", motivo: "ocupado" },
          { status: 409 },
        );
      }
    } catch (erro) {
      console.error("[lead] freeBusy falhou (seguindo sem checar):", erro);
    }

    try {
      const descricao = [
        `Paciente: ${lead.nome}`,
        `WhatsApp: ${whatsapp}`,
        wa,
        `E-mail: ${lead.email}`,
        `Interesse: ${interesse}`,
        `Origem: ${origem}`,
        "",
        `Pedido feito pelo site. Duração: ${agenda.duracaoMin} min.`,
      ].join("\n");

      const evento = await criarEvento({
        titulo: `Call de avaliação · ${lead.nome}`,
        descricao,
        inicio,
        fim,
        emailPaciente: lead.email,
      });
      eventoId = evento.id;
      meet = evento.meet;
    } catch (erro) {
      avisoAgenda = "⚠️ não foi possível criar na agenda: marcar manualmente";
      console.error("[lead] criar evento falhou:", erro);
    }
  }

  // ── 2. WhatsApp para a Dra. ──────────────────────────────
  const mensagem = [
    "🗓️ *Novo pedido de avaliação (site)*",
    "",
    `*Nome:* ${lead.nome}`,
    `*WhatsApp:* ${whatsapp}`,
    wa,
    `*E-mail:* ${lead.email}`,
    `*Interesse:* ${interesse}`,
    "",
    `*Call:* ${call} (${agenda.duracaoMin} min)`,
    `*Meet:* ${meet ?? avisoAgenda}`,
    `*Origem:* ${origem}`,
    "",
    "_Se ela preencher a ficha de pré-avaliação, o PDF chega em seguida._",
  ].join("\n");

  // ── 3. Webhook opcional ──────────────────────────────────
  const webhook = process.env.LEAD_WEBHOOK_URL;

  // Nenhuma dessas falhas pode bloquear a paciente.
  const resultados = await Promise.allSettled([
    enviarTexto(mensagem),
    webhook
      ? fetch(webhook, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            tipo: "lead",
            nome: lead.nome,
            whatsapp,
            email: lead.email,
            procedimento: lead.procedimento,
            interesse,
            data: lead.data,
            hora: lead.hora,
            inicio,
            call,
            eventoId,
            meet,
            origem: lead.origem ?? {},
            criadoEm: new Date().toISOString(),
          }),
          signal: AbortSignal.timeout(10_000),
        }).then((r) => {
          if (!r.ok) throw new Error(`webhook ${r.status}`);
        })
      : Promise.resolve(),
  ]);
  resultados.forEach((r, i) => {
    if (r.status === "rejected") console.error(`[lead] ${i === 0 ? "WhatsApp" : "webhook"} falhou:`, r.reason);
  });

  return NextResponse.json({ ok: true, eventoId, meet });
}
