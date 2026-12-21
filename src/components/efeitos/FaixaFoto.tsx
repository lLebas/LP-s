"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { site } from "@/content/site";
import { limitar, loopVisivel, reduzMovimento } from "@/lib/efeitos";

/**
 * Faixa de foto com parallax. A borda orgânica que "come" a foto é desenhada
 * pelo <BordaOrganica/>, que mora no topo da seção verde logo abaixo.
 */
export function FaixaFoto() {
  const secao = useRef<HTMLElement>(null);
  const foto = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = secao.current;
    const img = foto.current;
    if (!el || !img || reduzMovimento()) return;
    let ultimo = Number.NaN;
    return loopVisivel(el, () => {
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // -1 quando entra por baixo, +1 quando sai por cima
      const t = limitar((vh - r.top) / (vh + r.height), 0, 1) * 2 - 1;
      if (Math.abs(t - ultimo) < 0.0005) return;
      ultimo = t;
      img.style.transform = `translate3d(0, ${(t * 12).toFixed(3)}%, 0) scale(1.18)`;
    });
  }, []);

  return (
    <section
      ref={secao}
      aria-label={site.faixa.frase}
      className="relative h-[86vh] min-h-[480px] overflow-hidden bg-verde lg:h-[100vh]"
    >
      <div ref={foto} className="absolute inset-0 will-change-transform" style={{ transform: "scale(1.18)" }}>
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
        <p className="font-serif text-[40px] font-medium italic leading-tight text-creme drop-shadow-[0_2px_18px_rgba(43,26,28,0.45)] sm:text-6xl lg:text-[84px]">
          {site.faixa.frase}
        </p>
      </div>
    </section>
  );
}
