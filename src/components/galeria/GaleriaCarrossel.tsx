"use client";

import { memo, useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { ItemGaleria } from "@/content/galeria";

/**
 * Carrossel do celular (<768px): uma foto por vez (~85vw), scroll-snap mandatory.
 * O arrasto horizontal é feito com pointer events (touch-action: pan-y), então
 * o gesto vertical continua rolando a página normalmente.
 */
export const GaleriaCarrossel = memo(function GaleriaCarrossel({
  itens,
  aoAbrir,
}: {
  itens: ItemGaleria[];
  aoAbrir: (i: number, origem: HTMLElement) => void;
}) {
  const trilho = useRef<HTMLUListElement>(null);
  const [ativo, setAtivo] = useState(0);
  const passo = useRef(1);

  // índice ativo a partir do scrollLeft (no máximo 1x por frame)
  useEffect(() => {
    const el = trilho.current;
    if (!el) return;
    const medir = () => {
      const a = el.children[0] as HTMLElement | undefined;
      const b = el.children[1] as HTMLElement | undefined;
      passo.current = a && b ? b.offsetLeft - a.offsetLeft : el.clientWidth;
    };
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    let agendado = false;
    const rolar = () => {
      if (agendado) return;
      agendado = true;
      requestAnimationFrame(() => {
        agendado = false;
        setAtivo(Math.max(0, Math.min(itens.length - 1, Math.round(el.scrollLeft / passo.current))));
      });
    };
    el.addEventListener("scroll", rolar, { passive: true });
    return () => {
      ro.disconnect();
      el.removeEventListener("scroll", rolar);
    };
  }, [itens.length]);

  const irPara = (i: number) => {
    const el = trilho.current;
    if (!el) return;
    const alvo = Math.max(0, Math.min(itens.length - 1, i));
    el.scrollTo({ left: alvo * passo.current, behavior: "smooth" });
  };

  // arrasto horizontal com pointer events
  useEffect(() => {
    const el = trilho.current;
    if (!el) return;
    let id: number | null = null;
    let x0 = 0;
    let y0 = 0;
    let s0 = 0;
    let t0 = 0;
    let eixo: "x" | "y" | null = null;
    let restaura = 0;

    const baixar = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      id = e.pointerId;
      x0 = e.clientX;
      y0 = e.clientY;
      s0 = el.scrollLeft;
      t0 = performance.now();
      eixo = null;
    };
    const mover = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      const dx = e.clientX - x0;
      const dy = e.clientY - y0;
      if (!eixo) {
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
        eixo = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
        if (eixo === "y") {
          id = null; // vertical: a página rola
          return;
        }
        el.setPointerCapture(e.pointerId);
        window.clearTimeout(restaura);
        el.style.scrollSnapType = "none";
      }
      el.scrollLeft = s0 - dx;
    };
    const soltar = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      id = null;
      if (eixo !== "x") return;
      const dx = e.clientX - x0;
      const vel = dx / Math.max(1, performance.now() - t0);
      const base = Math.round(s0 / passo.current);
      let alvo = base;
      if (dx < -40 || vel < -0.35) alvo = base + 1;
      else if (dx > 40 || vel > 0.35) alvo = base - 1;
      alvo = Math.max(0, Math.min(itens.length - 1, alvo));
      el.scrollTo({ left: alvo * passo.current, behavior: "smooth" });
      restaura = window.setTimeout(() => {
        el.style.scrollSnapType = "";
      }, 450);
    };
    // não deixa o clique abrir a foto depois de um arrasto
    const clique = (e: MouseEvent) => {
      if (eixo === "x") {
        e.preventDefault();
        e.stopPropagation();
        eixo = null;
      }
    };
    el.addEventListener("pointerdown", baixar);
    el.addEventListener("pointermove", mover);
    el.addEventListener("pointerup", soltar);
    el.addEventListener("pointercancel", soltar);
    el.addEventListener("click", clique, true);
    return () => {
      window.clearTimeout(restaura);
      el.removeEventListener("pointerdown", baixar);
      el.removeEventListener("pointermove", mover);
      el.removeEventListener("pointerup", soltar);
      el.removeEventListener("pointercancel", soltar);
      el.removeEventListener("click", clique, true);
    };
  }, [itens.length]);

  return (
    <div className="pb-14">
      <ul
        ref={trilho}
        aria-label="Fotos da clínica"
        className="sem-barra flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain px-[7.5vw]"
        style={{ touchAction: "pan-y" }}
      >
        {itens.map((item, i) => (
          <li key={item.foto} className="w-[85vw] shrink-0 snap-center">
            <button
              type="button"
              onClick={(e) => aoAbrir(i, e.currentTarget)}
              aria-label={`Ver foto: ${item.titulo}`}
              className="relative block aspect-[4/5] w-full overflow-hidden rounded-card bg-vinho focus-visible:ring-offset-vinho-escuro"
              draggable={false}
            >
              <Image src={item.foto} alt="" fill sizes="85vw" className="pointer-events-none object-cover" draggable={false} />
            </button>
            <p className="mt-3 font-serif text-[22px] italic leading-tight text-creme">{item.titulo}</p>
          </li>
        ))}
      </ul>

      <div className="mt-5 flex justify-center gap-2" role="tablist" aria-label="Escolher foto">
        {itens.map((item, i) => (
          <button
            key={item.foto}
            type="button"
            role="tab"
            aria-selected={i === ativo}
            aria-label={`Foto ${i + 1}: ${item.titulo}`}
            onClick={() => irPara(i)}
            className="grid h-6 w-6 place-items-center"
          >
            <span
              className={`block h-2 rounded-full transition-[width,background-color] duration-300 ${
                i === ativo ? "w-6 bg-rose" : "w-2 bg-creme/40"
              }`}
            />
          </button>
        ))}
      </div>
    </div>
  );
});
