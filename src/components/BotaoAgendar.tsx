"use client";

import { useIrParaFormulario } from "@/lib/irParaFormulario";

type Variante = "primario" | "claro" | "outline" | "outline-claro";

const CLASSES: Record<Variante, string> = {
  primario: "btn-primario",
  claro: "btn-claro",
  outline: "btn-outline",
  "outline-claro": "btn-outline-claro",
};

/** Todo CTA que leva ao formulário do topo passa por aqui. */
export function BotaoAgendar({
  children,
  variante = "primario",
  grande = false,
  procedimento,
  className = "",
  seta = true,
}: {
  children: React.ReactNode;
  variante?: Variante;
  grande?: boolean;
  procedimento?: string;
  className?: string;
  seta?: boolean;
}) {
  const ir = useIrParaFormulario();
  return (
    <button
      type="button"
      onClick={() => ir(procedimento)}
      className={`${CLASSES[variante]} ${grande ? "btn-grande" : ""} ${className}`}
    >
      {children}
      {seta && (
        <span className="seta" aria-hidden="true">
          →
        </span>
      )}
    </button>
  );
}
