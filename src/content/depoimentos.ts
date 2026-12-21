/**
 * Depoimentos.
 *
 * VÍDEOS (carrossel estilo Reels, 9:16):
 *   coloque o vídeo em public/videos/ e a capa em public/images/ com os nomes abaixo.
 *   Enquanto o arquivo não existir, o card aparece como um degradê com o play desativado.
 *   Use só depoimentos com autorização por escrito da paciente.
 *
 * TEXTOS: os 3 cards abaixo do carrossel. Deixe `texto` vazio ("") para mostrar o card
 * em modo "esqueleto" (linhas suaves, sem texto) até ter o depoimento real.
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

export const depoimentosVideo: DepoimentoVideo[] = [
  { nome: "Paciente", procedimento: "Regenera 360°", video: "/videos/dep-1.mp4", poster: "/images/dep-1.jpg" },
  { nome: "Paciente", procedimento: "Hidratação profunda", video: "/videos/dep-2.mp4", poster: "/images/dep-2.jpg" },
  { nome: "Paciente", procedimento: "Estímulo de colágeno", video: "/videos/dep-3.mp4", poster: "/images/dep-3.jpg" },
  { nome: "Paciente", procedimento: "Rejuvenescimento", video: "/videos/dep-4.mp4", poster: "/images/dep-4.jpg" },
  { nome: "Paciente", procedimento: "Limpeza e renovação", video: "/videos/dep-5.mp4", poster: "/images/dep-5.jpg" },
];

export const depoimentosTexto: DepoimentoTexto[] = [
  { texto: "", nome: "", procedimento: "Regenera 360°" },
  { texto: "", nome: "", procedimento: "Hidratação profunda" },
  { texto: "", nome: "", procedimento: "Estímulo de colágeno" },
];
