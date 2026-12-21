/**
 * Depoimentos.
 *
 * VÍDEOS (3 cards, estilo Reels 9:16):
 *   coloque o vídeo em public/videos/ e a capa em public/images/ com os nomes abaixo.
 *   Enquanto o arquivo não existir, o card mostra só o degradê com o play.
 *   `nome` e `procedimento` aparecem embaixo de cada card.
 *
 * TEXTOS: `depoimentosTexto` fica vazio até existirem depoimentos REAIS (com autorização
 * por escrito da paciente). Nunca invente depoimento. Enquanto estiver vazio, a seção
 * mostra o bloco "O que você pode esperar" com as `expectativas`.
 */

export type DepoimentoVideo = {
  nome: string;
  procedimento: string;
  video: string; // ex.: "/videos/dep-1.mp4"
  poster: string; // ex.: "/images/dep-1.jpg"
};

export type DepoimentoTexto = {
  texto: string;
  nome: string;
  procedimento: string;
};

export type Expectativa = {
  icone: "conversa" | "espelho" | "acompanhamento";
  titulo: string;
  texto: string;
};

export const depoimentosVideo: DepoimentoVideo[] = [
  { nome: "Paciente", procedimento: "Regenera 360°", video: "/videos/dep-1.mp4", poster: "/images/dep-1.jpg" },
  { nome: "Paciente", procedimento: "Hidratação profunda", video: "/videos/dep-2.mp4", poster: "/images/dep-2.jpg" },
  { nome: "Paciente", procedimento: "Estímulo de colágeno", video: "/videos/dep-3.mp4", poster: "/images/dep-3.jpg" },
];

/** Depoimentos reais em texto. Exemplo de item: { texto: "…", nome: "Ana", procedimento: "Regenera 360°" } */
export const depoimentosTexto: DepoimentoTexto[] = [];

export const expectativasTitulo = "O que você pode esperar";

export const expectativas: Expectativa[] = [
  {
    icone: "conversa",
    titulo: "Uma avaliação sem pressa",
    texto: "Antes de qualquer procedimento, a Dra. Beatriz entende a sua pele, a sua rotina e o que você espera.",
  },
  {
    icone: "espelho",
    titulo: "Resultado que parece você",
    texto: "Nada de exagero. O objetivo é você se olhar no espelho e se reconhecer, só que mais descansada.",
  },
  {
    icone: "acompanhamento",
    titulo: "Acompanhamento de perto",
    texto: "Você não fica sozinha depois do procedimento: a evolução é acompanhada passo a passo.",
  },
];
