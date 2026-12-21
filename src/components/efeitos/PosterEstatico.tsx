"use client";

import { useState } from "react";
import { site } from "@/content/site";
import { MapaModal } from "@/components/MapaModal";

/** Cartaz estático (fallback do pôster de pano): mesmo visual, abre o mesmo modal do mapa. */
export function PosterEstatico({ aoAbrir }: { aoAbrir?: () => void }) {
  const [modal, setModal] = useState(false);
  const { poster } = site.localizacao;
  return (
    <>
      <div className="relative mx-auto aspect-[2/3] w-full max-w-[360px] lg:max-w-[400px]">
        <SombraPoster />
        <button
          type="button"
          onClick={() => (aoAbrir ? aoAbrir() : setModal(true))}
          className="relative flex h-full w-full flex-col items-center justify-center gap-5 rounded-[6px] bg-vinho p-8 text-center text-creme ring-1 ring-inset ring-creme/30"
        >
          <svg viewBox="0 0 24 24" className="h-16 w-16 text-creme" fill="currentColor" aria-hidden="true">
            <path d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z" />
          </svg>
          <span className="font-serif text-[44px] font-semibold leading-none">{poster.titulo}</span>
          <span className="text-[15px] text-rose">{poster.linha}</span>
          <span className="mt-2 rounded-full border border-creme/60 px-5 py-2 text-[14px] font-semibold">{poster.chamada}</span>
        </button>
      </div>
      {modal && <MapaModal aoFechar={() => setModal(false)} />}
    </>
  );
}

/** Sombra pré-renderizada (radial-gradient), no lugar de filter: drop-shadow. */
export function SombraPoster({ oculta = false }: { oculta?: boolean }) {
  return (
    <div
      aria-hidden="true"
      style={{ opacity: oculta ? 0 : 1, transition: "opacity .2s ease" }}
      className="pointer-events-none absolute -inset-x-[8%] -bottom-[7%] top-[10%] bg-[radial-gradient(closest-side,rgba(0,0,0,.42),rgba(0,0,0,.18)_55%,transparent)]"
    />
  );
}
