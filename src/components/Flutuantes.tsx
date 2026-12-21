"use client";

import { memo, useEffect, useState } from "react";
import { site } from "@/content/site";
import { ID_FORM, useIrParaFormulario } from "@/lib/irParaFormulario";

/**
 * Botão flutuante "Agendar" (sem atalho de WhatsApp: o formulário já envia o lead direto
 * pro WhatsApp da Dra.). Só aparece depois que o formulário do topo saiu da tela.
 */
export const Flutuantes = memo(function Flutuantes() {
  const [visivel, setVisivel] = useState(false);
  const ir = useIrParaFormulario();

  useEffect(() => {
    const form = document.getElementById(ID_FORM);
    if (!form) return;
    const obs = new IntersectionObserver(([e]) => {
      setVisivel(!e.isIntersecting && e.boundingClientRect.bottom < 0);
    });
    obs.observe(form);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      className={`fixed bottom-4 right-4 z-40 flex items-center gap-3 transition-[opacity,transform] duration-300 sm:bottom-6 sm:right-6 ${
        visivel ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"
      }`}
      aria-hidden={!visivel}
    >
      <button
        type="button"
        tabIndex={visivel ? 0 : -1}
        onClick={() => ir()}
        className="btn-primario min-h-[52px] px-6 shadow-[0_12px_30px_-10px_rgba(74,20,32,0.7)]"
      >
        {site.ctas.flutuante}
        <span className="seta" aria-hidden="true">
          →
        </span>
      </button>
    </div>
  );
});
