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

/** Textos da página /agendamento (ficha + escolha de horário). */
export const fichaTextos = {
  topo: (primeiroNome: string) => `Oi, ${primeiroNome}! Falta só escolher o horário da sua conversa de 20 min.`,
  caminhoFicha: {
    selo: "Recomendado",
    titulo: "Preencher a ficha (3 min) e ganhar prioridade",
    texto: "Respondendo agora, a Dra. Beatriz já chega na conversa conhecendo o seu caso.",
  },
  caminhoDireto: {
    titulo: "Agora não, só quero marcar o horário",
    texto: "Você escolhe o dia e o horário e pronto.",
  },
  titulo: "Ficha de pré-avaliação",
  intro: "Suas respostas vão direto para a Dra. Beatriz e não ficam guardadas no site.",
  consentimento:
    "Autorizo o envio destas informações de saúde à Dra. Beatriz Fonseca exclusivamente para a minha avaliação e atendimento (LGPD, art. 11). Elas não são armazenadas no site.",
  voltar: "Voltar",
  continuar: "Continuar",
  horarioTitulo: "Escolha o dia e o horário",
  horarioTexto: "Conversa de 20 minutos. Só aparecem os horários livres.",
  semHorarios: "Sem horários livres neste dia. Tente outro dia.",
  escolhaDia: "Escolha um dia pra ver os horários.",
  confirmar: "Confirmar meu horário",
  confirmando: "Confirmando…",
  erroOcupado: "Esse horário acabou de ser ocupado. Escolha outro, por favor.",
  erro: "Não conseguimos confirmar agora. Tente de novo em instantes ou chame no WhatsApp.",
  fimTitulo: "Tudo certo!",
  fimTexto: (quando: string, convite: boolean) =>
    `Sua conversa está marcada para ${quando}.${convite ? " O convite chegou no seu e-mail e a" : " A"} Dra. Beatriz confirma pelo WhatsApp.`,
  fimPrioridade: "Sua ficha foi enviada: seu atendimento está priorizado.",
  voltarSite: "Voltar ao site",
};
