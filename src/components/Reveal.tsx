"use client";

import { useEffect } from "react";

/**
 * Observa todos os elementos com a classe "reveal" e adiciona "visivel"
 * quando entram na tela. Com prefers-reduced-motion, mostra tudo direto.
 */
export function RevealObserver() {
  useEffect(() => {
    const elementos = Array.from(document.querySelectorAll<HTMLElement>(".reveal:not(.visivel)"));
    const reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduzido || !("IntersectionObserver" in window)) {
      elementos.forEach((el) => el.classList.add("visivel"));
      return;
    }

    const obs = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) {
          if (e.isIntersecting) {
            e.target.classList.add("visivel");
            obs.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );
    elementos.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  return null;
}
