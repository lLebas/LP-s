import "server-only";
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage, type RGB } from "pdf-lib";
import { site } from "@/content/site";

/** Fontes padrão do PDF usam WinAnsi: trocamos/removemos o que não é Latin-1. */
export function sanitizar(texto: string): string {
  return texto
    .normalize("NFC")
    .replace(/[\u2018\u2019\u201A\u2032]/g, "'")
    .replace(/[\u201C\u201D\u201E\u2033]/g, '"')
    .replace(/[\u2013\u2014\u2212]/g, "-")
    .replace(/\u2026/g, "...")
    .replace(/[\u2022\u00B7]/g, "·")
    .replace(/\u00A0/g, " ")
    .replace(/\r\n?/g, "\n")
    .replace(/\t/g, " ")
    .replace(/[^\n\x20-\x7E\u00A0-\u00FF]/g, "");
}

export type ItemFicha = { label: string; resposta: string };
export type SecaoPdf = { titulo: string; itens: ItemFicha[] };

export type DadosPdf = {
  paciente: { nome: string; whatsapp: string; email: string; interesse: string; call: string };
  secoes: SecaoPdf[];
  preenchidaEm: string;
};

const cor = (hex: string): RGB => {
  const n = parseInt(hex.replace("#", ""), 16);
  return rgb(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
};

const C = {
  vinho: cor("#6B1F2E"),
  creme: cor("#FDF6EC"),
  creme300: cor("#E9D9C8"),
  tinta: cor("#2B1A1C"),
  muted: cor("#8A7375"),
  branco: rgb(1, 1, 1),
  rose: cor("#E9B8BC"),
};

const A4: [number, number] = [595.28, 841.89];
const MARGEM = 50;
const LARGURA = A4[0] - MARGEM * 2;
const RODAPE = 50;

function quebrarLinhas(texto: string, fonte: PDFFont, tamanho: number, largura: number): string[] {
  const linhas: string[] = [];
  for (const paragrafo of sanitizar(texto).split("\n")) {
    const palavras = paragrafo.split(/ +/).filter(Boolean);
    if (palavras.length === 0) {
      linhas.push("");
      continue;
    }
    let atual = "";
    for (let palavra of palavras) {
      // palavra maior que a linha inteira: corta em pedaços
      while (fonte.widthOfTextAtSize(palavra, tamanho) > largura) {
        let corte = palavra.length - 1;
        while (corte > 1 && fonte.widthOfTextAtSize(palavra.slice(0, corte), tamanho) > largura) corte--;
        if (atual) {
          linhas.push(atual);
          atual = "";
        }
        linhas.push(palavra.slice(0, corte));
        palavra = palavra.slice(corte);
      }
      const tentativa = atual ? `${atual} ${palavra}` : palavra;
      if (fonte.widthOfTextAtSize(tentativa, tamanho) <= largura) {
        atual = tentativa;
      } else {
        linhas.push(atual);
        atual = palavra;
      }
    }
    if (atual) linhas.push(atual);
  }
  return linhas;
}

export async function gerarFichaPdf(dados: DadosPdf): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.setTitle(sanitizar(`Ficha de pré-avaliação - ${dados.paciente.nome}`));
  doc.setAuthor(sanitizar(site.profissional.nome));
  doc.setCreator("Site " + sanitizar(site.profissional.nome));

  const serifBold = await doc.embedFont(StandardFonts.TimesRomanBold);
  const sans = await doc.embedFont(StandardFonts.Helvetica);
  const sansBold = await doc.embedFont(StandardFonts.HelveticaBold);

  let pagina: PDFPage = doc.addPage(A4);
  let y = A4[1];

  const texto = (t: string, x: number, yy: number, fonte: PDFFont, tamanho: number, color: RGB) =>
    pagina.drawText(sanitizar(t), { x, y: yy, font: fonte, size: tamanho, color });

  const novaPagina = () => {
    pagina = doc.addPage(A4);
    // faixa fina no topo das páginas seguintes
    pagina.drawRectangle({ x: 0, y: A4[1] - 6, width: A4[0], height: 6, color: C.vinho });
    texto(`${site.profissional.nome} · Ficha de pré-avaliação`, MARGEM, A4[1] - 30, sans, 8, C.muted);
    texto(dados.paciente.nome, A4[0] - MARGEM - sans.widthOfTextAtSize(sanitizar(dados.paciente.nome), 8), A4[1] - 30, sans, 8, C.muted);
    y = A4[1] - 55;
  };

  const garantir = (altura: number) => {
    if (y - altura < RODAPE + 10) novaPagina();
  };

  // ── Cabeçalho ──────────────────────────────────────────────
  const alturaCab = 118;
  pagina.drawRectangle({ x: 0, y: A4[1] - alturaCab, width: A4[0], height: alturaCab, color: C.vinho });
  texto(site.profissional.nome, MARGEM, A4[1] - 52, serifBold, 26, C.branco);
  texto(`${site.profissional.titulo} · ${site.profissional.registro}`, MARGEM, A4[1] - 72, sans, 10, C.rose);
  texto("FICHA DE PRÉ-AVALIAÇÃO", MARGEM, A4[1] - 98, sansBold, 10, C.branco);
  y = A4[1] - alturaCab - 24;

  // ── Caixa com dados da paciente ───────────────────────────
  const campos: [string, string][] = [
    ["Nome", dados.paciente.nome],
    ["WhatsApp", dados.paciente.whatsapp],
    ["E-mail", dados.paciente.email],
    ["Interesse", dados.paciente.interesse],
    ["Call marcada", dados.paciente.call],
  ];
  const colLabel = 90;
  const linhasCampos = campos.map(([, v]) => quebrarLinhas(v || "-", sans, 10.5, LARGURA - 32 - colLabel));
  const alturaCaixa = 16 + linhasCampos.reduce((s, l) => s + l.length * 14 + 4, 0) + 8;
  pagina.drawRectangle({
    x: MARGEM,
    y: y - alturaCaixa,
    width: LARGURA,
    height: alturaCaixa,
    color: C.creme,
    borderColor: C.creme300,
    borderWidth: 1,
  });
  let yc = y - 22;
  campos.forEach(([label], i) => {
    texto(label.toUpperCase(), MARGEM + 16, yc, sansBold, 8, C.muted);
    linhasCampos[i].forEach((linha, j) => texto(linha, MARGEM + 16 + colLabel, yc - j * 14, sans, 10.5, C.tinta));
    yc -= linhasCampos[i].length * 14 + 4;
  });
  y -= alturaCaixa + 28;

  // ── Seções ─────────────────────────────────────────────────
  for (const secao of dados.secoes) {
    garantir(60);
    texto(secao.titulo, MARGEM, y, serifBold, 17, C.vinho);
    y -= 8;
    pagina.drawLine({
      start: { x: MARGEM, y },
      end: { x: MARGEM + LARGURA, y },
      thickness: 0.8,
      color: C.creme300,
    });
    y -= 18;

    for (const item of secao.itens) {
      const linhasLabel = quebrarLinhas(item.label, sansBold, 9, LARGURA);
      const linhasResp = quebrarLinhas(item.resposta || "-", sans, 10.5, LARGURA);

      // label + primeira linha da resposta sempre juntos
      garantir(linhasLabel.length * 12 + 16);
      for (const l of linhasLabel) {
        texto(l, MARGEM, y, sansBold, 9, C.muted);
        y -= 12;
      }
      y -= 2;
      for (const l of linhasResp) {
        garantir(14);
        texto(l, MARGEM, y, sans, 10.5, C.tinta);
        y -= 14;
      }
      y -= 10;
    }
    y -= 8;
  }

  // ── Rodapé em todas as páginas ────────────────────────────
  const paginas = doc.getPages();
  const aviso = sanitizar(
    `Preenchida pela paciente em ${dados.preenchidaEm} · Dados de saúde: uso restrito ao atendimento (LGPD)`,
  );
  paginas.forEach((p, i) => {
    p.drawLine({
      start: { x: MARGEM, y: RODAPE - 8 },
      end: { x: A4[0] - MARGEM, y: RODAPE - 8 },
      thickness: 0.5,
      color: C.creme300,
    });
    const numero = `${i + 1}/${paginas.length}`;
    const larguraNum = sans.widthOfTextAtSize(numero, 8);
    const linhasAviso = quebrarLinhas(aviso, sans, 7.5, LARGURA - larguraNum - 16);
    linhasAviso.forEach((l, j) =>
      p.drawText(l, { x: MARGEM, y: RODAPE - 22 - j * 10, font: sans, size: 7.5, color: C.muted }),
    );
    p.drawText(numero, { x: A4[0] - MARGEM - larguraNum, y: RODAPE - 22, font: sans, size: 8, color: C.muted });
  });

  return doc.save();
}
