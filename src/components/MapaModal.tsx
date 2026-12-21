"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";

/** Modal com o Google Maps grande (90vw x 80vh). Fecha com X ou Esc. */
export function MapaModal({ aoFechar }: { aoFechar: () => void }) {
  const { endereco, localizacao } = site;
  const [visivel, setVisivel] = useState(false);
  const fecharBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    requestAnimationFrame(() => setVisivel(true));
    fecharBtn.current?.focus({ preventScroll: true });
    const tecla = (e: KeyboardEvent) => e.key === "Escape" && fechar();
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fechar = () => {
    setVisivel(false);
    window.setTimeout(aoFechar, 250);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Mapa: ${endereco.completo}`}
      className={`fixed inset-0 z-[170] flex items-center justify-center overflow-y-auto overscroll-contain p-[2vw] transition-opacity duration-300 ${
        visivel ? "opacity-100" : "opacity-0"
      }`}
    >
      <div className="absolute inset-0 bg-tinta/80 backdrop-blur-sm" onClick={fechar} />
      <div className="relative flex w-[90vw] flex-col overflow-hidden rounded-card border border-creme-300 bg-creme shadow-[0_40px_80px_-30px_rgba(0,0,0,0.7)]">
        <div className="flex items-start justify-between gap-4 px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <p className="font-serif text-[28px] font-semibold leading-tight text-tinta">{endereco.predio}</p>
            <p className="text-[15px] text-tinta-suave">{endereco.completo}</p>
          </div>
          <button
            ref={fecharBtn}
            type="button"
            onClick={fechar}
            aria-label="Fechar mapa"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-creme-300 bg-papel text-2xl text-vinho transition-colors hover:bg-vinho hover:text-creme"
          >
            ×
          </button>
        </div>
        <iframe
          title={`Mapa: ${endereco.completo}`}
          src={endereco.mapsEmbed}
          className="h-[min(80vh,calc(100vh-220px))] w-full border-0 bg-creme-200"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
        <div className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
          <a href={endereco.mapsLink} target="_blank" rel="noopener noreferrer" className="btn-outline">
            {localizacao.abrirMaps}
          </a>
          <a href={endereco.comoChegar} target="_blank" rel="noopener noreferrer" className="btn-primario">
            {localizacao.comoChegar}
            <span className="seta" aria-hidden="true">
              →
            </span>
          </a>
        </div>
      </div>
    </div>
  );
}
