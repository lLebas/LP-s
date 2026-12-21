"use client";

import { memo, useEffect } from "react";
import Image from "next/image";
import { site } from "@/content/site";
import { limitar, reduzMovimento } from "@/lib/efeitos";
import { ouvirScroll, usePosicao } from "@/lib/scroll";

/**
 * Faixa de foto com parallax (só transform, no listener de scroll compartilhado).
 * A borda orgânica que "come" a foto mora no topo da seção verde logo abaixo.
 */
export const FaixaFoto = memo(function FaixaFoto() {
  const { ref: secao, pos } = usePosicao<HTMLElement>();
  const fotoId = "faixa-foto";

  useEffect(() => {
    if (reduzMovimento()) return;
    const img = document.getElementById(fotoId);
    if (!img) return;
    let ultimo = Number.NaN;
    return ouvirScroll((y, vh) => {
      const { topo, altura } = pos.current;
      const top = topo - y;
      if (top > vh || top + altura < 0) return; // fora da tela
      const t = limitar((vh - top) / (vh + altura)) * 2 - 1;
      if (Math.abs(t - ultimo) < 0.001) return;
      ultimo = t;
      // o bloco tem 124% da altura da seção (inset -12%); 9% dele = 11,2% da seção: nunca vaza
      img.style.transform = `translate3d(0, ${(t * 9).toFixed(3)}%, 0)`;
    });
  }, [pos]);

  return (
    <section
      ref={secao}
      aria-label={site.faixa.frase}
      className="relative h-[86vh] min-h-[480px] overflow-hidden bg-verde [contain:paint] lg:h-[100vh]"
    >
      <div id={fotoId} className="absolute inset-x-0 -bottom-[12%] -top-[12%] will-change-transform">
        <Image src={site.faixa.imagem} alt={site.faixa.alt} fill sizes="100vw" className="object-cover" />
      </div>
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-tinta/45 via-tinta/10 to-transparent" />

      {/* sai do hero sem corte seco */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        className="absolute inset-x-0 top-0 h-[70px] w-full sm:h-[110px]"
      >
        <path fill="#FDF6EC" d="M0 0h1440v46c-150 40-300 58-480 34S640 8 460 22 140 84 0 64Z" />
      </svg>

      <div className="absolute inset-x-0 top-[22%] z-10 px-6 text-center">
        <p className="frase-faixa font-serif text-[40px] font-medium italic leading-tight text-creme [text-shadow:0_2px_18px_rgba(43,26,28,0.45)] sm:text-6xl lg:text-[84px]">
          {site.faixa.frase}
        </p>
      </div>
    </section>
  );
});
