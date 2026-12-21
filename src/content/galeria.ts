/**
 * Fotos da galeria (seção "A clínica").
 * titulo: legenda curta (carrossel do celular e foto aberta) · legenda: texto de apoio na foto aberta
 * foto: caminho em /public. Troque as fotos em public/images mantendo os nomes, ou aponte para novos arquivos.
 */
export type ItemGaleria = { titulo: string; legenda: string; foto: string };

export const galeria: ItemGaleria[] = [
  { titulo: "Recepção", legenda: "Um espaço calmo pra você chegar sem pressa.", foto: "/images/clinica-1.jpg" },
  { titulo: "Sala de procedimentos", legenda: "Luz natural e conforto em cada detalhe.", foto: "/images/clinica-2.jpg" },
  { titulo: "Detalhes", legenda: "Cuidado que aparece nas pequenas coisas.", foto: "/images/clinica-3.jpg" },
  { titulo: "Maca", legenda: "Atendimento individual, uma paciente por vez.", foto: "/images/clinica-4.jpg" },
  { titulo: "Produtos", legenda: "Ativos selecionados para a sua pele.", foto: "/images/clinica-5.jpg" },
  { titulo: "Fachada", legenda: "Ed. Mix Park Sul, SGAS 910, Asa Sul.", foto: "/images/clinica-6.jpg" },
];
