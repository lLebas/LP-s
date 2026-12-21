"use client";

import { memo, useEffect, useState } from "react";
import { site } from "@/content/site";
import { linkWhatsapp } from "@/lib/format";
import { ID_FORM, useIrParaFormulario } from "@/lib/irParaFormulario";
import { IconeWhats } from "@/components/LeadForm";

/**
 * Botões flutuantes (Agendar + WhatsApp). Só aparecem depois que o formulário do topo
 * saiu da tela, pra nunca cobrir o botão do form.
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
      <a
        href={linkWhatsapp(site.contato.whatsapp, site.contato.whatsappMensagem)}
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={visivel ? 0 : -1}
        aria-label={site.ctas.whatsapp}
        className="flex h-[52px] w-[52px] items-center justify-center rounded-full border-2 border-verde bg-creme text-verde shadow-[0_12px_30px_-10px_rgba(0,0,0,0.55)] transition-transform hover:-translate-y-0.5"
      >
        <IconeWhats className="h-7 w-7" />
      </a>
    </div>
  );
});
