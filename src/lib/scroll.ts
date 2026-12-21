"use client";

import { useEffect, useRef } from "react";

/**
 * UM único listener de scroll/resize para a página inteira.
 * Os componentes se inscrevem aqui em vez de criar o próprio listener.
 * As notificações saem no máximo uma vez por frame (rAF).
 */

type Ouvinte = (y: number, vh: number) => void;

export const tela = { y: 0, vh: 0, vw: 0 };

const ouvintes = new Set<Ouvinte>();
let ligado = false;
let agendado = false;

function emitir() {
  agendado = false;
  ouvintes.forEach((o) => o(tela.y, tela.vh));
}

function aoRolar() {
  tela.y = window.scrollY;
  if (!agendado) {
    agendado = true;
    requestAnimationFrame(emitir);
  }
}

function aoRedimensionar() {
  tela.vh = window.innerHeight;
  tela.vw = window.innerWidth;
  aoRolar();
}

function ligar() {
  if (ligado || typeof window === "undefined") return;
  ligado = true;
  tela.y = window.scrollY;
  tela.vh = window.innerHeight;
  tela.vw = window.innerWidth;
  window.addEventListener("scroll", aoRolar, { passive: true });
  window.addEventListener("resize", aoRedimensionar, { passive: true });
}

/** Inscreve um ouvinte. Retorna a função de cancelar. */
export function ouvirScroll(o: Ouvinte): () => void {
  ligar();
  ouvintes.add(o);
  return () => {
    ouvintes.delete(o);
  };
}

export function lerTela() {
  ligar();
  return tela;
}

/**
 * Mede a posição absoluta (topo/altura no documento) de um elemento só quando
 * algo muda de tamanho (ResizeObserver), nunca dentro de um loop de animação.
 */
export function usePosicao<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const pos = useRef({ topo: 0, altura: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const medir = () => {
      const r = el.getBoundingClientRect();
      pos.current = { topo: r.top + window.scrollY, altura: r.height };
    };
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    ro.observe(document.documentElement);
    return () => ro.disconnect();
  }, []);
  return { ref, pos };
}
