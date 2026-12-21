/**
 * Regras da agenda de avaliações.
 * diasDaSemana: 0 = domingo, 1 = segunda … 6 = sábado.
 */
export const agenda = {
  diasDaSemana: [1, 2, 4, 5], // seg, ter, qui, sex
  blocos: [
    { nome: "Manhã", inicio: "08:00", fim: "11:00" },
    { nome: "Tarde", inicio: "15:00", fim: "18:00" },
  ],
  duracaoMin: 20,
  diasParaMostrar: 8,
  antecedenciaMinHoras: 3,
  bloqueados: ["2026-12-24", "2026-12-25", "2026-12-31", "2027-01-01"],
  fuso: "-03:00",
  /** Usado na Google Agenda. */
  fusoNome: "America/Sao_Paulo",
};

export type Agenda = typeof agenda;
