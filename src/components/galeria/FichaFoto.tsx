"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { ItemGaleria } from "@/content/galeria";
import { reduzMovimento } from "@/lib/efeitos";

/**
 * Foto aberta ("ficha"), em qualquer tela:
 * - a foto sai do lugar clicado e cresce até o centro (FLIP);
 * - arrastar pro lado troca de foto com slide; ← → no teclado; arrastar pra baixo fecha; Esc fecha.
 */
export function FichaFoto({
  itens,
  inicial,
  origem,
  aoFechar,
}: {
  itens: ItemGaleria[];
  inicial: number;
  origem: DOMRect | null;
  aoFechar: () => void;
}) {
  const [atual, setAtual] = useState(inicial);
  const [visivel, setVisivel] = useState(false);
  const foto = useRef<HTMLDivElement>(null);
  const fecharBtn = useRef<HTMLButtonElement>(null);
  const fechando = useRef(false);
  const trocando = useRef(false);
  const atualRef = useRef(inicial);
  atualRef.current = atual;
  const item = itens[atual];
  const total = itens.length;

  // FLIP de abertura
  useEffect(() => {
    const el = foto.current;
    fecharBtn.current?.focus({ preventScroll: true });
    const html = document.documentElement;
    const antes = html.style.overflow;
    html.style.overflow = "hidden";
    requestAnimationFrame(() => setVisivel(true));
    if (el && origem && !reduzMovimento()) {
      const fim = el.getBoundingClientRect();
      el.animate(
        [
          {
            transform: `translate(${origem.left - fim.left}px, ${origem.top - fim.top}px) scale(${origem.width / fim.width}, ${origem.height / fim.height})`,
          },
          { transform: "none" },
        ],
        { duration: 560, easing: "cubic-bezier(.2,.7,.2,1)" },
      );
    }
    return () => {
      html.style.overflow = antes;
    };
    // só na abertura
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fechar = useCallback(
    async (deslocY = 0) => {
      if (fechando.current) return;
      fechando.current = true;
      setVisivel(false);
      const el = foto.current;
      if (el && !reduzMovimento()) {
        if (origem && atualRef.current === inicial && deslocY === 0) {
          const fim = el.getBoundingClientRect();
          await el.animate(
            [
              { transform: "none" },
              {
                transform: `translate(${origem.left - fim.left}px, ${origem.top - fim.top}px) scale(${origem.width / fim.width}, ${origem.height / fim.height})`,
              },
            ],
            { duration: 420, easing: "cubic-bezier(.7,0,.2,1)", fill: "forwards" },
          ).finished;
        } else {
          await el.animate(
            [
              { transform: `translate3d(0, ${deslocY}px, 0)`, opacity: 1 },
              { transform: `translate3d(0, ${Math.max(deslocY, 0) + window.innerHeight * 0.4}px, 0)`, opacity: 0 },
            ],
            { duration: 300, easing: "cubic-bezier(.4,0,1,1)", fill: "forwards" },
          ).finished;
        }
      } else {
        await new Promise((r) => setTimeout(r, 200));
      }
      aoFechar();
    },
    [aoFechar, inicial, origem],
  );

  /** troca de foto com slide; dir 1 = próxima, -1 = anterior */
  const ir = useCallback(
    async (dir: 1 | -1, alvo?: number, deslocX = 0) => {
      if (trocando.current || fechando.current) return;
      const novo = alvo ?? (atualRef.current + dir + total) % total;
      if (novo === atualRef.current) return;
      const el = foto.current;
      if (!el || reduzMovimento()) {
        setAtual(novo);
        return;
      }
      trocando.current = true;
      const largura = el.offsetWidth + 40;
      await el.animate(
        [
          { transform: `translate3d(${deslocX}px, 0, 0)`, opacity: 1 },
          { transform: `translate3d(${-dir * largura}px, 0, 0)`, opacity: 0 },
        ],
        { duration: 220, easing: "cubic-bezier(.4,0,1,1)", fill: "forwards" },
      ).finished;
      setAtual(novo);
      await new Promise((r) => requestAnimationFrame(r));
      const entra = el.animate(
        [
          { transform: `translate3d(${dir * largura}px, 0, 0)`, opacity: 0 },
          { transform: "translate3d(0, 0, 0)", opacity: 1 },
        ],
        { duration: 320, easing: "cubic-bezier(.2,.7,.2,1)", fill: "forwards" },
      );
      await entra.finished;
      entra.cancel();
      trocando.current = false;
    },
    [total],
  );

  // teclado
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        void fechar();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        void ir(1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        void ir(-1);
      }
    };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [fechar, ir]);

  // gestos na foto: lado = troca, baixo = fecha
  useEffect(() => {
    const el = foto.current;
    if (!el) return;
    let id: number | null = null;
    let x0 = 0;
    let y0 = 0;
    let t0 = 0;
    let eixo: "x" | "y" | null = null;
    let dx = 0;
    let dy = 0;

    const baixar = (e: PointerEvent) => {
      if (trocando.current || fechando.current) return;
      id = e.pointerId;
      x0 = e.clientX;
      y0 = e.clientY;
      t0 = performance.now();
      eixo = null;
      dx = dy = 0;
      el.setPointerCapture(e.pointerId);
    };
    const mover = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      dx = e.clientX - x0;
      dy = e.clientY - y0;
      if (!eixo) {
        if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
        eixo = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
      }
      if (eixo === "x") el.style.transform = `translate3d(${dx}px, 0, 0)`;
      else if (dy > 0) {
        el.style.transform = `translate3d(0, ${dy}px, 0) scale(${1 - Math.min(dy / 2000, 0.12)})`;
        el.style.opacity = String(1 - Math.min(dy / 600, 0.5));
      }
    };
    const soltar = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      id = null;
      const dt = Math.max(1, performance.now() - t0);
      const limpar = () => {
        el.style.transform = "";
        el.style.opacity = "";
      };
      if (eixo === "x" && (Math.abs(dx) > 60 || Math.abs(dx / dt) > 0.45)) {
        const d = dx < 0 ? 1 : -1;
        const desloc = dx;
        limpar();
        void ir(d, undefined, desloc);
      } else if (eixo === "y" && (dy > 90 || dy / dt > 0.5)) {
        const desloc = dy;
        limpar();
        void fechar(desloc);
      } else if (eixo) {
        // volta pro lugar
        const de = el.style.transform;
        limpar();
        el.animate([{ transform: de || "none" }, { transform: "none" }], {
          duration: 240,
          easing: "cubic-bezier(.2,.7,.2,1)",
        });
      }
      eixo = null;
    };
    el.addEventListener("pointerdown", baixar);
    el.addEventListener("pointermove", mover);
    el.addEventListener("pointerup", soltar);
    el.addEventListener("pointercancel", soltar);
    return () => {
      el.removeEventListener("pointerdown", baixar);
      el.removeEventListener("pointermove", mover);
      el.removeEventListener("pointerup", soltar);
      el.removeEventListener("pointercancel", soltar);
    };
  }, [fechar, ir]);

  return (
    <div role="dialog" aria-modal="true" aria-label={item.titulo} className="fixed inset-0 z-[150] overflow-y-auto overscroll-contain">
      <div
        className={`absolute inset-0 bg-vinho-escuro transition-opacity duration-300 ${visivel ? "opacity-100" : "opacity-0"}`}
        onClick={() => void fechar()}
      />
      <div className="pointer-events-none relative mx-auto flex min-h-full max-w-[1100px] flex-col items-center gap-6 px-5 py-6 md:flex-row md:items-center md:gap-14 md:py-10 [&>*]:pointer-events-auto">
        <button
          ref={fecharBtn}
          type="button"
          onClick={() => void fechar()}
          className="btn-outline-claro absolute left-5 top-5 z-10 min-h-[44px] px-4 py-2 md:left-6 md:top-6"
          aria-label="Fechar e voltar para a galeria"
        >
          <span aria-hidden="true">←</span> Voltar
        </button>

        <div className="relative mt-16 w-full max-w-[min(440px,58vh)] shrink-0 md:mt-0">
          {/* sombra pronta (não anima) */}
          <div aria-hidden="true" className="absolute -inset-x-4 -bottom-6 top-8 rounded-[40px] bg-[radial-gradient(closest-side,rgba(0,0,0,.45),transparent)]" />
          <div
            ref={foto}
            className="relative aspect-[3/4] w-full cursor-grab select-none overflow-hidden rounded-card bg-vinho active:cursor-grabbing"
            style={{ touchAction: "none" }}
          >
            <Image
              key={item.foto}
              src={item.foto}
              alt={item.titulo}
              fill
              sizes="(min-width: 768px) 440px, 90vw"
              className="pointer-events-none object-cover"
              draggable={false}
              priority
            />
          </div>
          <div className="mt-3 flex items-center justify-between md:hidden" aria-hidden="true">
            <span className="text-[13px] text-creme/60">Arraste para o lado · para baixo fecha</span>
          </div>
        </div>

        <div className={`w-full text-creme transition-[opacity,transform] duration-500 ${visivel ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"}`}>
          <p className="rotulo-claro">
            {String(atual + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
          </p>
          <h3 className="mt-2 font-serif text-[44px] font-semibold italic leading-none text-creme md:text-[64px]">{item.titulo}</h3>
          <p className="mt-4 max-w-md text-[16px] leading-relaxed text-creme/85">{item.legenda}</p>

          <div className="mt-6 hidden gap-3 md:flex">
            <button type="button" onClick={() => void ir(-1)} className="btn-outline-claro min-h-[44px] px-4 py-2" aria-label="Foto anterior">
              <span aria-hidden="true">←</span>
            </button>
            <button type="button" onClick={() => void ir(1)} className="btn-outline-claro min-h-[44px] px-4 py-2" aria-label="Próxima foto">
              <span aria-hidden="true">→</span>
            </button>
          </div>

          <ul className="sem-barra mt-6 flex gap-2 overflow-x-auto pb-2" aria-label="Outras fotos">
            {itens.map((it, i) => (
              <li key={it.foto} className="shrink-0">
                <button
                  type="button"
                  onClick={() => void ir(i > atual ? 1 : -1, i)}
                  aria-label={it.titulo}
                  aria-current={i === atual || undefined}
                  className={`relative block h-20 w-16 overflow-hidden rounded-lg border-2 transition-[border-color,opacity] ${
                    i === atual ? "border-rose opacity-100" : "border-transparent opacity-60 hover:opacity-100"
                  }`}
                >
                  <Image src={it.foto} alt="" fill sizes="64px" className="object-cover" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
