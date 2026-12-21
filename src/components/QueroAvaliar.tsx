"use client";

import { EVENTO_PROCEDIMENTO } from "@/components/LeadForm";

/** Pré-seleciona o procedimento nos formulários e rola até o form do topo. */
export function QueroAvaliar({
  procedimento,
  children,
  className,
}: {
  procedimento: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        window.dispatchEvent(new CustomEvent(EVENTO_PROCEDIMENTO, { detail: procedimento }));
        const reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        document.getElementById("agendar")?.scrollIntoView({ behavior: reduzido ? "auto" : "smooth", block: "start" });
        // leva o foco pro primeiro campo sem pular a rolagem
        window.setTimeout(() => document.getElementById("form-hero-nome")?.focus({ preventScroll: true }), reduzido ? 0 : 600);
      }}
    >
      {children}
    </button>
  );
}
