"use client";

import type { LeadSalvo } from "@/lib/schemas";

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

const CHAVE_ORIGEM = "bia:origem";
const CHAVE_LEAD = "bia:lead";
const PARAMS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid", "gclid"];

/** Guarda UTMs / fbclid / gclid da URL no sessionStorage (a primeira origem da sessão vale). */
export function capturarOrigem(): void {
  try {
    const url = new URLSearchParams(window.location.search);
    const novos: Record<string, string> = {};
    for (const p of PARAMS) {
      const v = url.get(p);
      if (v) novos[p] = v.slice(0, 300);
    }
    if (Object.keys(novos).length === 0) return;
    const atual = lerOrigem();
    sessionStorage.setItem(CHAVE_ORIGEM, JSON.stringify({ ...novos, ...atual }));
  } catch {
    /* sessionStorage indisponível (modo privado antigo etc.) */
  }
}

export function lerOrigem(): Record<string, string> {
  try {
    const bruto = sessionStorage.getItem(CHAVE_ORIGEM);
    return bruto ? (JSON.parse(bruto) as Record<string, string>) : {};
  } catch {
    return {};
  }
}

export function salvarLead(lead: LeadSalvo): void {
  try {
    sessionStorage.setItem(CHAVE_LEAD, JSON.stringify(lead));
    sessionStorage.removeItem("bia:agendado"); // lead novo: começa o agendamento do zero
  } catch {
    /* ignora */
  }
}

export function lerLead(): unknown {
  try {
    const bruto = sessionStorage.getItem(CHAVE_LEAD);
    return bruto ? JSON.parse(bruto) : null;
  } catch {
    return null;
  }
}

export function rastrearLead(procedimento: string): void {
  try {
    const eventID = `lead-${Date.now()}`;
    window.fbq?.("track", "Lead", { content_name: procedimento }, { eventID });
    window.gtag?.("event", "generate_lead", { procedimento, event_id: eventID });
  } catch {
    /* pixel bloqueado não pode travar o fluxo */
  }
}

export function rastrearAgendamento(params: { eventoId?: string | null; comFicha: boolean }): void {
  try {
    const eventID = params.eventoId ?? `agenda-${Date.now()}`;
    window.fbq?.("track", "Schedule", { com_ficha: params.comFicha }, { eventID });
    window.gtag?.("event", "agendamento", { com_ficha: params.comFicha, event_id: eventID });
  } catch {
    /* ignora */
  }
}
