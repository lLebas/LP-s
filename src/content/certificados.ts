/**
 * Formação e certificados (seção "Sobre").
 * O bloco só aparece quando esta lista tiver itens.
 * imagem é opcional: com imagem, o card abre a foto do certificado ampliada.
 *
 * Exemplo:
 * { titulo: "Pós-graduação em Saúde Estética", instituicao: "Nome da instituição", ano: "2024", imagem: "/images/cert-1.jpg" },
 */
export type Certificado = {
  titulo: string;
  instituicao: string;
  ano: string;
  imagem?: string;
};

export const certificados: Certificado[] = [];
