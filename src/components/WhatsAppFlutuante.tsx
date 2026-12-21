"use client";

import { useEffect, useState } from "react";
import { site } from "@/content/site";
import { linkWhatsapp } from "@/lib/format";
import { IconeWhats } from "@/components/LeadForm";

/** Só aparece depois de rolar 90% da altura da tela, pra não cobrir o botão do formulário. */
export function WhatsAppFlutuante() {
  const [visivel, setVisivel] = useState(false);

  useEffect(() => {
    const aoRolar = () => setVisivel(window.scrollY > window.innerHeight * 0.9);
    aoRolar();
    window.addEventListener("scroll", aoRolar, { passive: true });
    window.addEventListener("resize", aoRolar);
    return () => {
      window.removeEventListener("scroll", aoRolar);
      window.removeEventListener("resize", aoRolar);
    };
  }, []);

  return (
    <a
      href={linkWhatsapp(site.contato.whatsapp, site.contato.whatsappMensagem)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={site.cta.whatsappFlutuante}
      aria-hidden={!visivel}
      tabIndex={visivel ? 0 : -1}
      className={`fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-verde text-creme shadow-[0_12px_30px_-8px_rgba(46,61,48,0.6)] transition-[opacity,transform] duration-300 hover:bg-[#24312a] ${
        visivel ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"
      }`}
    >
      <IconeWhats className="h-7 w-7" />
    </a>
  );
}
