/**
 * Fotos da galeria (seção "A clínica").
 * titulo: aparece em itálico quando a foto é aberta · legenda: texto de apoio · foto: caminho em /public
 * Troque as fotos em public/images mantendo os nomes, ou aponte para novos arquivos.
 */
export type ItemGaleria = { titulo: string; legenda: string; foto: string };

export const galeria: ItemGaleria[] = [
  { titulo: "Recepção", legenda: "Trocar: um espaço calmo pra você chegar sem pressa.", foto: "/images/clinica-1.jpg" },
  { titulo: "Sala de procedimentos", legenda: "Trocar: luz natural e conforto em cada detalhe.", foto: "/images/clinica-2.jpg" },
  { titulo: "Detalhes", legenda: "Trocar: cuidado que aparece nas pequenas coisas.", foto: "/images/clinica-3.jpg" },
  { titulo: "Maca", legenda: "Trocar: atendimento individual, uma paciente por vez.", foto: "/images/clinica-4.jpg" },
  { titulo: "Produtos", legenda: "Trocar: ativos selecionados para a sua pele.", foto: "/images/clinica-5.jpg" },
  { titulo: "Fachada", legenda: "Trocar: Ed. Mix Park Sul, SGAS 910, Asa Sul.", foto: "/images/clinica-6.jpg" },
];
