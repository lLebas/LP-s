import { NextResponse } from "next/server";
import { fichaApiSchema } from "@/lib/schemas";
import { ficha, type Pergunta } from "@/content/ficha";
import { gerarFichaPdf, type SecaoPdf } from "@/lib/pdf";
import { enviarPdf } from "@/lib/evolution";
import { anotarNoEvento, googleConfigurado } from "@/lib/google";
import { mascaraWhatsapp, nomeProcedimento, slug } from "@/lib/format";
import { rotuloCompleto } from "@/lib/agenda";
import { agenda } from "@/content/agenda";

export const dynamic = "force-dynamic";

/**
 * A ficha NÃO é salva em lugar nenhum (dado de saúde / LGPD):
 * vira PDF em memória, vai pro WhatsApp da Dra. e é descartada.
 */

type Respostas = Record<string, string | string[]>;

function vazia(v: string | string[] | undefined): boolean {
  return v === undefined || (Array.isArray(v) ? v.length === 0 : v.trim() === "");
}

function formatarResposta(p: Pergunta, r: Respostas): string {
  const v = r[p.id];
  if (vazia(v)) return "";
  switch (p.tipo) {
    case "simnao": {
      if (v === "sim") {
        const det = r[`${p.id}__detalhe`];
        return typeof det === "string" && det.trim() ? `Sim - ${det.trim()}` : "Sim";
      }
      return v === "nao" ? "Não" : String(v);
    }
    case "data": {
      const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v));
      return m ? `${m[3]}/${m[2]}/${m[1]}` : String(v);
    }
    case "numero":
      return p.unidade ? `${v} ${p.unidade}` : String(v);
    case "multipla":
      return Array.isArray(v) ? v.join(", ") : String(v);
    default:
      return Array.isArray(v) ? v.join(", ") : String(v).trim();
  }
}

function agoraNaClinica(): string {
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: agenda.fusoNome,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
    .format(new Date())
    .replace(",", " às");
}

export async function POST(req: Request) {
  let corpo: unknown;
  try {
    corpo = await req.json();
  } catch {
    return NextResponse.json({ ok: false, erro: "JSON inválido" }, { status: 400 });
  }

  const parsed = fichaApiSchema.safeParse(corpo);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, erro: "Dados inválidos", campos: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }
  const { lead, respostas } = parsed.data;

  const faltando = ficha
    .flatMap((s) => s.perguntas)
    .filter((p) => p.obrigatoria && vazia(respostas[p.id]))
    .map((p) => p.id);
  if (faltando.length) {
    return NextResponse.json({ ok: false, erro: "Perguntas obrigatórias", faltando }, { status: 400 });
  }

  const call = rotuloCompleto(lead.data, lead.hora);
  const whatsapp = mascaraWhatsapp(lead.whatsapp);
  const interesse = nomeProcedimento(lead.procedimento);

  const secoes: SecaoPdf[] = ficha.map((s) => ({
    titulo: s.titulo,
    itens: s.perguntas.map((p) => ({ label: p.label, resposta: formatarResposta(p, respostas) })),
  }));

  let pdf: Uint8Array;
  try {
    pdf = await gerarFichaPdf({
      paciente: { nome: lead.nome, whatsapp, email: lead.email, interesse, call: `${call} (${agenda.duracaoMin} min)` },
      secoes,
      preenchidaEm: agoraNaClinica(),
    });
  } catch (erro) {
    console.error("[ficha] erro ao gerar PDF:", erro);
    return NextResponse.json({ ok: false, erro: "Falha ao gerar a ficha" }, { status: 500 });
  }

  const fileName = `ficha-${slug(lead.nome) || "paciente"}-${lead.data}.pdf`;
  const caption = [
    `📋 *Ficha de pré-avaliação: ${lead.nome}*`,
    `*WhatsApp:* ${whatsapp}`,
    `*Interesse:* ${interesse}`,
    `*Call:* ${call}`,
    "",
    "Paciente com prioridade: ficha preenchida ✅",
  ].join("\n");

  const tarefas: Promise<void>[] = [
    enviarPdf({ base64: Buffer.from(pdf).toString("base64"), fileName, caption }),
  ];
  if (lead.eventoId && googleConfigurado()) {
    tarefas.push(anotarNoEvento(lead.eventoId, "✅ Ficha de pré-avaliação preenchida"));
  }

  const resultados = await Promise.allSettled(tarefas);
  resultados.forEach((r, i) => {
    if (r.status === "rejected") console.error(`[ficha] ${i === 0 ? "WhatsApp (PDF)" : "agenda"} falhou:`, r.reason);
  });

  return NextResponse.json({ ok: true });
}
