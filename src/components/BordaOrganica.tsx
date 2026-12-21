"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { site } from "@/content/site";

/**
 * Faixa de foto com uma borda irregular cor de creme que sobe com o scroll
 * e vai "comendo" a imagem. O progresso vai em --p (0 → 1).
 */
export function BordaOrganica() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reduzido = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;

    const atualizar = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
      el.style.setProperty("--p", p.toFixed(4));
    };
    const agendar = () => {
      if (!frame) frame = requestAnimationFrame(atualizar);
    };

    if (reduzido.matches) {
      el.style.setProperty("--p", "0.5");
      return;
    }

    atualizar();
    window.addEventListener("scroll", agendar, { passive: true });
    window.addEventListener("resize", agendar);
    return () => {
      window.removeEventListener("scroll", agendar);
      window.removeEventListener("resize", agendar);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section
      ref={ref}
      aria-label={site.faixa.frase}
      className="borda-organica relative h-[62vh] min-h-[380px] overflow-hidden bg-verde lg:h-[78vh]"
    >
      <Image
        src={site.faixa.imagem}
        alt={site.faixa.alt}
        fill
        sizes="100vw"
        className="object-cover"
      />
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-tinta/40 via-tinta/10 to-transparent" />

      <div className="absolute inset-x-0 top-[14%] z-10 px-6 text-center">
        <p className="font-serif text-[38px] italic leading-tight text-creme drop-shadow-[0_2px_18px_rgba(43,26,28,0.35)] sm:text-6xl lg:text-7xl">
          {site.faixa.frase}
        </p>
      </div>

      {/* camada de trás, mais clara */}
      <svg
        aria-hidden="true"
        className="camada-suave absolute inset-x-0 bottom-0 h-full w-full"
        viewBox="0 0 1440 600"
        preserveAspectRatio="none"
      >
        <path
          fill="#F6EADB"
          fillOpacity="0.75"
          d="M0 96C120 52 214 132 352 104 498 74 556 18 716 36c150 17 214 98 368 88 140-9 220-78 356-60V600H0Z"
        />
      </svg>
      {/* camada da frente, creme do fundo da página */}
      <svg
        aria-hidden="true"
        className="camada absolute inset-x-0 bottom-0 h-full w-full"
        viewBox="0 0 1440 600"
        preserveAspectRatio="none"
      >
        <path
          fill="#FDF6EC"
          d="M0 70c96-34 170 40 286 30 128-11 176-84 316-82 150 3 196 92 352 96 150 4 214-70 330-64 70 4 118 26 156 44V600H0Z"
        />
      </svg>
    </section>
  );
}
