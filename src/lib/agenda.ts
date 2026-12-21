import { agenda } from "@/content/agenda";

/**
 * Tudo aqui trabalha no fuso da clínica (agenda.fuso), não no fuso do servidor
 * nem do navegador. Datas são strings "AAAA-MM-DD" e horas "HH:MM".
 */

export type Slot = {
  hora: string; // "08:40"
  bloco: string; // "Manhã" | "Tarde"
  inicio: string; // ISO com fuso
  fim: string;
};

const DIAS_CURTOS = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];

function fusoEmMinutos(fuso = agenda.fuso): number {
  const m = /^([+-])(\d{2}):(\d{2})$/.exec(fuso);
  if (!m) return 0;
  const total = Number(m[2]) * 60 + Number(m[3]);
  return m[1] === "-" ? -total : total;
}

function paraMinutos(hora: string): number {
  const [h, m] = hora.split(":").map(Number);
  return h * 60 + m;
}

function deMinutos(total: number): string {
  const h = Math.floor(total / 60);
  const m = total % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function dataValida(data: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) return false;
  const d = new Date(`${data}T12:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === data;
}

/** Dia da semana (0–6) de uma data "AAAA-MM-DD", independente do fuso. */
export function diaDaSemana(data: string): number {
  return new Date(`${data}T12:00:00Z`).getUTCDay();
}

/** Data de hoje ("AAAA-MM-DD") no fuso da clínica. */
export function hojeNaClinica(agora: Date = new Date()): string {
  return new Date(agora.getTime() + fusoEmMinutos() * 60_000).toISOString().slice(0, 10);
}

function somarDias(data: string, dias: number): string {
  const d = new Date(`${data}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + dias);
  return d.toISOString().slice(0, 10);
}

export function inicioISO(data: string, hora: string): string {
  return `${data}T${hora}:00${agenda.fuso}`;
}

export function fimISO(data: string, hora: string): string {
  const fim = deMinutos(paraMinutos(hora) + agenda.duracaoMin);
  return `${data}T${fim}:00${agenda.fuso}`;
}

export function diaAtende(data: string): boolean {
  return (
    dataValida(data) &&
    agenda.diasDaSemana.includes(diaDaSemana(data)) &&
    !agenda.bloqueados.includes(data)
  );
}

/**
 * Slots de `duracaoMin` dentro dos blocos do dia, sem os que já passaram
 * ou que estão a menos de `antecedenciaMinHoras` de agora.
 */
export function slotsDoDia(data: string, agora: Date = new Date()): Slot[] {
  if (!diaAtende(data)) return [];
  const limite = agora.getTime() + agenda.antecedenciaMinHoras * 3_600_000;
  const slots: Slot[] = [];

  for (const bloco of agenda.blocos) {
    const fimBloco = paraMinutos(bloco.fim);
    for (let t = paraMinutos(bloco.inicio); t + agenda.duracaoMin <= fimBloco; t += agenda.duracaoMin) {
      const hora = deMinutos(t);
      const inicio = inicioISO(data, hora);
      if (Date.parse(inicio) < limite) continue;
      slots.push({ hora, bloco: bloco.nome, inicio, fim: fimISO(data, hora) });
    }
  }
  return slots;
}

/** Próximos `diasParaMostrar` dias de atendimento que ainda têm algum horário. */
export function proximosDias(agora: Date = new Date()): string[] {
  const dias: string[] = [];
  let data = hojeNaClinica(agora);
  for (let i = 0; i < 90 && dias.length < agenda.diasParaMostrar; i++) {
    if (slotsDoDia(data, agora).length > 0) dias.push(data);
    data = somarDias(data, 1);
  }
  return dias;
}

/** Confere se data + hora é um horário que as regras permitem agora. */
export function slotPermitido(data: string, hora: string, agora: Date = new Date()): boolean {
  if (!proximosDias(agora).includes(data)) return false;
  return slotsDoDia(data, agora).some((s) => s.hora === hora);
}

function ddmm(data: string): string {
  const [, m, d] = data.split("-");
  return `${d}/${m}`;
}

/** "seg 22/12" */
export function rotuloDia(data: string): string {
  return `${DIAS_CURTOS[diaDaSemana(data)]} ${ddmm(data)}`;
}

/** Partes para os chips: { semana: "Seg", data: "22/12" } */
export function partesDoDia(data: string): { semana: string; data: string } {
  const s = DIAS_CURTOS[diaDaSemana(data)];
  return { semana: s.charAt(0).toUpperCase() + s.slice(1), data: ddmm(data) };
}

/** "seg, 22/12 às 08h40" */
export function rotuloCompleto(data: string, hora: string): string {
  return `${DIAS_CURTOS[diaDaSemana(data)]}, ${ddmm(data)} às ${hora.replace(":", "h")}`;
}

/** Intervalo do dia inteiro (para o freeBusy). */
export function intervaloDoDia(data: string): { timeMin: string; timeMax: string } {
  return { timeMin: `${data}T00:00:00${agenda.fuso}`, timeMax: `${data}T23:59:59${agenda.fuso}` };
}

export function conflita(slot: { inicio: string; fim: string }, ocupado: { start: string; end: string }): boolean {
  return Date.parse(slot.inicio) < Date.parse(ocupado.end) && Date.parse(slot.fim) > Date.parse(ocupado.start);
}
