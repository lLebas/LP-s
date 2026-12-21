import { NextResponse } from "next/server";
import { agendarApiSchema } from "@/lib/schemas";
import { conflita, fimISO, inicioISO, rotuloCompleto, slotPermitido } from "@/lib/agenda";
import { criarEvento, googleConfigurado, ocupados } from "@/lib/google";
import { enviarPdf, enviarTexto } from "@/lib/evolution";
import { gerarFichaPdf, type SecaoPdf } from "@/lib/pdf";
import { descreverOrigem, linkWhatsapp, mascaraWhatsapp, nomeProcedimento, slug } from "@/lib/format";
import { ficha, type Pergunta } from "@/content/ficha";
import { agenda } from "@/content/agenda";

export const dynamic = "force-dynamic";

/**
 * Passo 2 do fluxo: horário escolhido (+ ficha opcional).
 * A ficha NÃO é salva em lugar nenhum (dado de saúde / LGPD): vira PDF em memória,
 * vai pro WhatsApp da Dra. e é descartada.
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

  const parsed = agendarApiSchema.safeParse(corpo);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, erro: "Dados inválidos", campos: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }
  const { lead, data, hora } = parsed.data;
  const respostas = parsed.data.respostas && Object.keys(parsed.data.respostas).length ? parsed.data.respostas : null;
  const comFicha = respostas !== null;

  if (comFicha) {
    const faltando = ficha
      .flatMap((s) => s.perguntas)
      .filter((p) => p.obrigatoria && vazia(respostas[p.id]))
      .map((p) => p.id);
    if (faltando.length) {
      return NextResponse.json({ ok: false, erro: "Perguntas obrigatórias", faltando }, { status: 400 });
    }
  }

  if (!slotPermitido(data, hora)) {
    return NextResponse.json({ ok: false, erro: "Horário indisponível", motivo: "slot-invalido" }, { status: 409 });
  }

  const inicio = inicioISO(data, hora);
  const fim = fimISO(data, hora);
  const call = `${rotuloCompleto(data, hora)} (${agenda.duracaoMin} min)`;
  const whatsapp = mascaraWhatsapp(lead.whatsapp);
  const wa = linkWhatsapp(lead.whatsapp);
  const interesse = nomeProcedimento(lead.procedimento);
  const origem = descreverOrigem(lead.origem);

  // ── 1. Google Agenda ─────────────────────────────────────
  let eventoId: string | null = null;
  let meet: string | null = null;
  let convite = false;
  let avisoAgenda = "agenda não configurada: marcar manualmente";

  if (googleConfigurado()) {
    try {
      const busy = await ocupados(inicio, fim);
      if (busy.some((b) => conflita({ inicio, fim }, b))) {
        return NextResponse.json({ ok: false, erro: "Horário ocupado", motivo: "ocupado" }, { status: 409 });
      }
    } catch (erro) {
      console.error("[agendar] freeBusy falhou (seguindo sem checar):", erro);
    }

    try {
      const descricao = [
        comFicha ? "⭐ PRIORIDADE: ficha de pré-avaliação preenchida (PDF no WhatsApp)" : "Sem ficha de pré-avaliação",
        "",
        `Paciente: ${lead.nome}`,
        `WhatsApp: ${whatsapp}`,
        wa,
        `E-mail: ${lead.email}`,
        `Interesse: ${interesse}`,
        `Origem: ${origem}`,
      ].join("\n");

      const evento = await criarEvento({
        titulo: `${comFicha ? "⭐ PRIORIDADE · " : ""}Call de avaliação · ${lead.nome}`,
        descricao,
        inicio,
        fim,
        emailPaciente: lead.email,
      });
      eventoId = evento.id;
      meet = evento.meet;
      convite = evento.convidou;
    } catch (erro) {
      avisoAgenda = "⚠️ não foi possível criar na agenda: marcar manualmente";
      console.error("[agendar] criar evento falhou:", erro);
    }
  }

  // ── 2. Mensagem 2 pro WhatsApp da Dra. (uma só) ──────────
  const linhas = [
    comFicha ? "⭐ *Horário marcado · PRIORIDADE*" : "🗓️ *Horário marcado*",
    "",
    `*Nome:* ${lead.nome}`,
    `*WhatsApp:* ${whatsapp}`,
    wa,
    `*E-mail:* ${lead.email}`,
    `*Interesse:* ${interesse}`,
    "",
    `*Call:* ${call}`,
    `*Meet:* ${meet ?? avisoAgenda}`,
    `*Origem:* ${origem}`,
    "",
    comFicha ? "Ficha preenchida ✅ prioridade" : "Sem ficha",
  ];
  const mensagem = linhas.join("\n");

  try {
    if (comFicha) {
      const secoes: SecaoPdf[] = ficha.map((s) => ({
        titulo: s.titulo,
        itens: s.perguntas.map((p) => ({ label: p.label, resposta: formatarResposta(p, respostas) })),
      }));
      const pdf = await gerarFichaPdf({
        paciente: { nome: lead.nome, whatsapp, email: lead.email, interesse, call },
        secoes,
        preenchidaEm: agoraNaClinica(),
      });
      await enviarPdf({
        base64: Buffer.from(pdf).toString("base64"),
        fileName: `ficha-${slug(lead.nome) || "paciente"}-${data}.pdf`,
        caption: mensagem,
      });
    } else {
      await enviarTexto(mensagem);
    }
  } catch (erro) {
    // Não bloqueia a paciente: o horário já está escolhido.
    console.error("[agendar] WhatsApp falhou:", erro);
  }

  return NextResponse.json({ ok: true, eventoId, meet, convite });
}
