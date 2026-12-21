/**
 * FICHA DE PRÉ-AVALIAÇÃO
 * Perguntas DE EXEMPLO: troque pelas perguntas reais da Dra. Beatriz.
 *
 * Tipos:
 *  - texto | textarea | data | numero
 *  - simnao   → Sim/Não; quando "Sim", abre o campo `detalhe`
 *  - opcoes   → escolha única (radio)
 *  - multipla → várias opções; `exclusiva` desmarca as outras (ex.: "Nenhuma")
 *
 * `obrigatoria: true` → precisa ser respondida para enviar.
 */

export type TipoPergunta = "texto" | "textarea" | "data" | "numero" | "simnao" | "opcoes" | "multipla";

export type Pergunta = {
  id: string;
  label: string;
  tipo: TipoPergunta;
  obrigatoria?: boolean;
  placeholder?: string;
  unidade?: string;
  opcoes?: string[];
  exclusiva?: string;
  detalhe?: string;
};

export type SecaoFicha = {
  id: string;
  titulo: string;
  perguntas: Pergunta[];
};

export const ficha: SecaoFicha[] = [
  {
    id: "sobre-voce",
    titulo: "Sobre você",
    perguntas: [
      { id: "nascimento", label: "Data de nascimento", tipo: "data", obrigatoria: true },
      { id: "profissao", label: "Profissão", tipo: "texto", placeholder: "Ex.: advogada" },
      { id: "altura", label: "Altura", tipo: "numero", unidade: "cm", placeholder: "165" },
      { id: "peso", label: "Peso", tipo: "numero", unidade: "kg", placeholder: "60" },
    ],
  },
  {
    id: "sua-pele",
    titulo: "Sua pele e seus objetivos",
    perguntas: [
      {
        id: "queixa",
        label: "O que mais te incomoda na sua pele hoje?",
        tipo: "textarea",
        obrigatoria: true,
        placeholder: "Ex.: linhas na testa, pele sem viço, manchas…",
      },
      {
        id: "expectativa",
        label: "O que você espera do tratamento?",
        tipo: "textarea",
        placeholder: "Conte com as suas palavras",
      },
      {
        id: "procedimentosAnteriores",
        label: "Já fez algum procedimento estético?",
        tipo: "simnao",
        detalhe: "Quais e quando?",
      },
    ],
  },
  {
    id: "saude",
    titulo: "Saúde",
    perguntas: [
      { id: "medicamentos", label: "Usa algum medicamento contínuo?", tipo: "simnao", detalhe: "Quais?" },
      { id: "alergias", label: "Tem alguma alergia?", tipo: "simnao", detalhe: "A quê?" },
      {
        id: "gestante",
        label: "Está gestante ou amamentando?",
        tipo: "opcoes",
        opcoes: ["Não", "Gestante", "Amamentando"],
      },
      {
        id: "condicoes",
        label: "Tem alguma destas condições?",
        tipo: "multipla",
        opcoes: [
          "Diabetes",
          "Hipertensão",
          "Doença autoimune",
          "Herpes recorrente",
          "Problemas de cicatrização",
          "Nenhuma",
        ],
        exclusiva: "Nenhuma",
      },
      {
        id: "acidos",
        label: "Usa ácidos ou retinoides na pele?",
        tipo: "simnao",
        detalhe: "Quais produtos?",
      },
      {
        id: "protetor",
        label: "Usa protetor solar?",
        tipo: "opcoes",
        opcoes: ["Todos os dias", "Às vezes", "Raramente"],
      },
      { id: "fuma", label: "Fuma?", tipo: "simnao", detalhe: "Com que frequência?" },
    ],
  },
];

export const fichaTextos = {
  card: {
    rotulo: "Quer ser atendida mais rápido?",
    titulo: "Preencha a ficha de pré-avaliação e ganhe prioridade.",
    botao: "Preencher a ficha (3 min)",
  },
  titulo: "Ficha de pré-avaliação",
  intro: "Suas respostas vão direto para a Dra. Beatriz e ajudam a aproveitar melhor a sua conversa.",
  consentimento:
    "Autorizo o envio destas informações de saúde à Dra. Beatriz Fonseca exclusivamente para a minha avaliação e atendimento (LGPD, art. 11). Elas não são armazenadas no site.",
  botao: "Enviar ficha e priorizar meu atendimento",
  enviando: "Enviando…",
  sucessoTitulo: "Ficha enviada! Seu atendimento está priorizado.",
  sucessoTexto: "A Dra. Beatriz já recebeu suas respostas e vai falar com você pelo WhatsApp.",
  erro: "Não conseguimos enviar a ficha agora. Tente de novo em instantes.",
};
