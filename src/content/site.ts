/**
 * TODO O TEXTO DO SITE FICA AQUI.
 * Edite à vontade: os componentes só leem deste arquivo.
 */

export type ProcedimentoId =
  | "rejuvenescimento"
  | "colageno"
  | "hidratacao"
  | "limpeza"
  | "regenera360"
  | "nao-sei";

export const site = {
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://drabeatrizfonseca.com.br",

  profissional: {
    nome: "Dra. Beatriz Fonseca",
    primeiroNome: "Beatriz",
    titulo: "Biomédica Esteta",
    registro: "CRBM-DF 18601",
    formacao: "Pós-graduada em Saúde Estética",
  },

  contato: {
    whatsapp: "5561920059179",
    whatsappFormatado: "(61) 92005-9179",
    whatsappMensagem: "Olá, Dra. Beatriz! Vim pelo site e gostaria de agendar uma avaliação.",
    email: "contato@drabeatrizfonseca.com.br",
    instagram: "drabeatrizfonseca",
    pagamento: "Pix, débito e crédito em até 12x",
  },

  endereco: {
    linha1: "SGAS 910, Asa Sul",
    cidade: "Brasília",
    uf: "DF",
    cep: "70390-100",
    observacao: "Atendimento presencial com agendamento exclusivo",
    mapsEmbed: "https://www.google.com/maps?q=SGAS+910+Asa+Sul+Bras%C3%ADlia+DF+70390-100&output=embed",
    mapsLink: "https://www.google.com/maps/search/?api=1&query=SGAS+910+Asa+Sul+Bras%C3%ADlia+DF",
  },

  /** Valor da avaliação. Deixe mostrarValor: false para não exibir em lugar nenhum. */
  avaliacao: {
    mostrarValor: false,
    valor: "R$ 37",
    detalhe: "100% abatido no seu procedimento",
  },

  seo: {
    title: "Dra. Beatriz Fonseca | Biomedicina Estética em Brasília",
    description:
      "Biomédica esteta na Asa Sul, Brasília. Rejuvenescimento, estímulo de colágeno, hidratação profunda e o protocolo Regenera 360°. Pele saudável, resultado natural. Agende sua avaliação.",
    ogImage: "/images/og.jpg",
  },

  nav: [
    { href: "#protocolo", label: "Protocolo" },
    { href: "#procedimentos", label: "Procedimentos" },
    { href: "#sobre", label: "Sobre" },
    { href: "#duvidas", label: "Dúvidas" },
  ],

  cta: {
    header: "Agendar avaliação",
    whatsappFlutuante: "Falar no WhatsApp",
  },

  hero: {
    selo: "CRBM-DF 18601 · Asa Sul, Brasília",
    tituloLinha1: "Pele saudável,",
    tituloLinha2: "resultado",
    tituloDestaque: "natural.",
    subtitulo:
      "Tratamentos de biomedicina estética pensados pra sua pele, no seu tempo. Sem exageros, sem mudar quem você é: só a melhor versão da sua pele.",
    fraseMobile: "Cuidado individual pra sua pele, sem mudar quem você é.",
    botaoSecundario: "Conhecer o Regenera 360°",
    provas: ["Atendimento individual", "Pós-graduada em Saúde Estética", "Parcelamento em até 12x"],
  },

  form: {
    titulo: "Agende sua avaliação",
    subtitulo: "Escolha um horário pra uma conversa de 20 min",
    botao: "Quero agendar minha avaliação",
    enviando: "Enviando…",
    rodape: "A Dra. Beatriz confirma seu horário pelo WhatsApp",
    lgpd: "Autorizo o contato pelo WhatsApp e o uso dos meus dados para este agendamento, conforme a LGPD.",
    erroHorarioOcupado: "Esse horário acabou de ser ocupado. Escolha outro, por favor.",
    erroGenerico: "Não conseguimos enviar agora. Tente de novo ou chame no WhatsApp.",
    semHorarios: "Sem horários livres neste dia. Tente outro dia.",
  },

  faixa: {
    frase: "cuidar da pele é cuidar de você",
    imagem: "/images/faixa.jpg",
    alt: "Ambiente da clínica com luz natural",
  },

  regenera: {
    rotulo: "Protocolo carro-chefe",
    titulo: "Regenera 360°",
    botao: "Quero o Regenera 360°",
    texto: [
      "Um protocolo que trata a pele por inteiro: estimula o colágeno, devolve a hidratação e acelera a renovação celular.",
      "O resultado é uma pele mais firme, viçosa e uniforme, sem mudar as suas feições. As pessoas notam que você está bem, não que você “fez alguma coisa”.",
    ],
    beneficios: [
      {
        numero: "01",
        titulo: "Colágeno",
        texto: "Estimula a produção natural de colágeno pra uma pele mais firme e com mais sustentação.",
      },
      {
        numero: "02",
        titulo: "Hidratação",
        texto: "Repõe a água da pele de dentro pra fora, devolvendo o viço e o toque macio.",
      },
      {
        numero: "03",
        titulo: "Renovação celular",
        texto: "Acelera a renovação da pele, suavizando manchas, textura e linhas finas.",
      },
    ],
  },

  procedimentos: {
    rotulo: "Procedimentos",
    titulo: "Cuidados pensados pra sua pele",
    texto: "Cada indicação nasce da avaliação. Aqui vai uma ideia do que fazemos juntas.",
    botao: "Quero avaliar →",
    seloDestaque: "Carro-chefe",
    itens: [
      {
        id: "regenera360" as ProcedimentoId,
        nome: "Regenera 360°",
        texto: "Colágeno, hidratação e renovação celular num só protocolo, sem mudar suas feições.",
        destaque: true,
      },
      {
        id: "rejuvenescimento" as ProcedimentoId,
        nome: "Rejuvenescimento",
        texto: "Suaviza linhas e sinais do tempo respeitando a sua expressão.",
        destaque: false,
      },
      {
        id: "colageno" as ProcedimentoId,
        nome: "Estímulo de colágeno",
        texto: "Mais firmeza e sustentação com o colágeno que a sua própria pele produz.",
        destaque: false,
      },
      {
        id: "hidratacao" as ProcedimentoId,
        nome: "Hidratação profunda e glow",
        texto: "Ácido hialurônico pra devolver água, viço e aquele brilho saudável.",
        destaque: false,
      },
      {
        id: "limpeza" as ProcedimentoId,
        nome: "Limpeza e renovação",
        texto: "Pele limpa, poros mais finos e textura uniforme.",
        destaque: false,
      },
      {
        id: "nao-sei" as ProcedimentoId,
        nome: "Não sei ainda",
        texto: "Sem problema. A avaliação existe pra isso: a gente descobre juntas.",
        destaque: false,
      },
    ],
  },

  /** Opções do select do formulário (mesmos ids dos procedimentos). */
  opcoesProcedimento: [
    { id: "regenera360" as ProcedimentoId, label: "Regenera 360°" },
    { id: "rejuvenescimento" as ProcedimentoId, label: "Rejuvenescimento" },
    { id: "colageno" as ProcedimentoId, label: "Estímulo de colágeno" },
    { id: "hidratacao" as ProcedimentoId, label: "Hidratação profunda e glow (ácido hialurônico)" },
    { id: "limpeza" as ProcedimentoId, label: "Limpeza e renovação" },
    { id: "nao-sei" as ProcedimentoId, label: "Não sei ainda" },
  ],

  comoComecar: {
    rotulo: "Como começar",
    titulo: "Três passos até a sua pele",
    passos: [
      {
        titulo: "Escolha dia e horário",
        texto: "Pelo formulário, em menos de um minuto. A Dra. Beatriz confirma pelo WhatsApp.",
      },
      {
        titulo: "Conversa de avaliação",
        texto: "Uma conversa de 20 minutos pra entender sua pele, sua rotina e o que você espera.",
      },
      {
        titulo: "Plano personalizado",
        texto: "Você recebe um plano feito pra você, com o passo a passo e os valores.",
      },
    ],
    banner: {
      titulo: "Comece com uma conversa",
      texto: "Sem compromisso e sem pressa. Primeiro a gente se conhece, depois decide junto.",
      botao: "Agendar minha avaliação",
    },
  },

  sobre: {
    rotulo: "Sobre",
    titulo: "Prazer, eu sou a Beatriz",
    imagem: "/images/dra-beatriz.jpg",
    alt: "Dra. Beatriz Fonseca na clínica",
    paragrafos: [
      "Sou biomédica esteta, pós-graduada em Saúde Estética, e atendo na Asa Sul com agenda exclusiva, uma paciente por vez.",
      "Não trabalho com protocolo pronto de gaveta. Cada pele tem uma história, e o meu trabalho começa ouvindo a sua: rotina, expectativas, o que te incomoda e o que você quer preservar.",
      "Acredito em resultado natural: pele saudável, bonita de perto, sem exagero. Quero que você se olhe no espelho e se reconheça, só que mais descansada.",
    ],
    assinatura: "Beatriz Fonseca",
  },

  galeria: {
    rotulo: "A clínica",
    titulo: "Um refúgio de calma na Asa Sul",
    texto:
      "Um espaço pensado pra você desacelerar: atendimento individual, sem sala de espera cheia e com tempo pra conversar.",
    colunaA: [
      { src: "/images/clinica-1.jpg", alt: "Recepção da clínica" },
      { src: "/images/clinica-2.jpg", alt: "Sala de atendimento" },
      { src: "/images/clinica-3.jpg", alt: "Detalhe da decoração" },
    ],
    colunaB: [
      { src: "/images/clinica-4.jpg", alt: "Maca de procedimentos" },
      { src: "/images/clinica-5.jpg", alt: "Produtos utilizados" },
      { src: "/images/clinica-6.jpg", alt: "Fachada da clínica" },
    ],
  },

  depoimentos: {
    rotulo: "Depoimentos",
    titulo: "O que dizem as pacientes",
    itens: [
      {
        texto: "Trocar: depoimento real da paciente (com autorização por escrito).",
        nome: "Nome da paciente",
        detalhe: "Regenera 360°",
      },
      {
        texto: "Trocar: depoimento real da paciente (com autorização por escrito).",
        nome: "Nome da paciente",
        detalhe: "Hidratação profunda",
      },
      {
        texto: "Trocar: depoimento real da paciente (com autorização por escrito).",
        nome: "Nome da paciente",
        detalhe: "Estímulo de colágeno",
      },
    ],
  },

  faq: {
    rotulo: "Dúvidas",
    titulo: "Perguntas frequentes",
    itens: [
      {
        id: "primeira-avaliacao",
        pergunta: "Como funciona a primeira avaliação?",
        resposta:
          "Você escolhe um dia e horário no formulário e a Dra. Beatriz confirma pelo WhatsApp. Na avaliação, ela entende a sua pele e a sua rotina antes de indicar qualquer tratamento.",
      },
      {
        id: "conversa",
        pergunta: "Como é a conversa de 20 minutos?",
        resposta:
          "É uma conversa tranquila pra entender o que te incomoda, o que você espera e o seu histórico. Se quiser adiantar, depois de agendar você pode preencher uma ficha de pré-avaliação.",
      },
      {
        id: "regenera",
        pergunta: "O que é o Regenera 360°?",
        resposta:
          "É o protocolo carro-chefe da clínica: combina estímulo de colágeno, hidratação profunda e renovação celular pra deixar a pele mais firme, viçosa e uniforme, sem mudar suas feições.",
      },
      {
        id: "repouso",
        pergunta: "Precisa de repouso depois?",
        resposta:
          "Na maioria dos procedimentos você volta à rotina no mesmo dia. Quando há algum cuidado especial, como evitar sol ou maquiagem por algumas horas, isso é explicado antes, no seu plano.",
      },
      {
        id: "pagamento",
        pergunta: "Quais as formas de pagamento?",
        resposta: "Pix, débito e crédito em até 12x.",
      },
    ],
  },

  ctaFinal: {
    titulo: "Sua pele merece um cuidado só seu",
    texto: "Escolha o melhor dia e horário. A gente começa com uma conversa.",
  },

  footer: {
    aviso:
      "Resultados podem variar de pessoa para pessoa. As informações deste site não substituem uma avaliação profissional individual.",
  },
};

export type Site = typeof site;
