import { NextResponse } from "next/server";
import { leadApiSchema } from "@/lib/schemas";
import { enviarTexto } from "@/lib/evolution";
import { descreverOrigem, linkWhatsapp, mascaraWhatsapp, nomeProcedimento } from "@/lib/format";

export const dynamic = "force-dynamic";

/**
 * Passo 1 do fluxo: a paciente deixou os dados no formulário do topo.
 * Avisa a Dra. (mensagem 1) e manda o lead pro webhook. O horário vem depois, em /api/agendar.
 */
export async function POST(req: Request) {
  let corpo: unknown;
  try {
    corpo = await req.json();
  } catch {
    return NextResponse.json({ ok: false, erro: "JSON inválido" }, { status: 400 });
  }

  // Honeypot: robô preencheu o campo escondido → finge que deu certo.
  if (corpo && typeof corpo === "object" && String((corpo as { site?: unknown }).site ?? "").trim()) {
    return NextResponse.json({ ok: true });
  }

  const parsed = leadApiSchema.safeParse(corpo);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, erro: "Dados inválidos", campos: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }
  const lead = parsed.data;
  const whatsapp = mascaraWhatsapp(lead.whatsapp);
  const interesse = nomeProcedimento(lead.procedimento);
  const origem = descreverOrigem(lead.origem);

  const mensagem = [
    "🆕 *Novo lead (site)*",
    `*Nome:* ${lead.nome}`,
    `*WhatsApp:* ${whatsapp} (${linkWhatsapp(lead.whatsapp)})`,
    `*E-mail:* ${lead.email}`,
    `*Interesse:* ${interesse}`,
    `*Origem:* ${origem}`,
    "_Escolhendo horário agora…_",
  ].join("\n");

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

  return NextResponse.json({ ok: true });
}
