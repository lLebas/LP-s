"use client";

import { memo, useEffect, useRef } from "react";
import Image from "next/image";
import type { ItemGaleria } from "@/content/galeria";
import { criarLoop, reduzMovimento } from "@/lib/efeitos";
import { ouvirScroll, tela } from "@/lib/scroll";

/**
 * COLUNAS OPOSTAS (desktop, ≥768px)
 * 3 colunas (2 no tablet). Colunas alternadas sobem e descem enquanto a seção cruza a tela.
 * - Com suporte: CSS scroll-driven animation (animation-timeline: view()), zero JS por frame.
 * - Sem suporte: rAF com lerp só no transform, que dorme quando chega no alvo.
 * Cada trilho tem no máximo 2 cópias das fotos.
 */

/** [de, até] em % da altura do trilho (50% = uma cópia inteira) */
const FAIXAS: [number, number][] = [
  [-6, -42],
  [-44, -8],
  [-12, -48],
];

function rotacionar<T>(lista: T[], n: number): T[] {
  const k = ((n % lista.length) + lista.length) % lista.length;
  return [...lista.slice(k), ...lista.slice(0, k)];
}

export const ColunasOpostas = memo(function ColunasOpostas({
  itens,
  aoAbrir,
}: {
  itens: ItemGaleria[];
  aoAbrir: (i: number, origem: HTMLElement) => void;
}) {
  const palco = useRef<HTMLDivElement>(null);
  const trilhos = useRef<(HTMLDivElement | null)[]>([]);

  const colunas = [0, 1, 2].map((c) => rotacionar(itens.map((item, i) => ({ item, i })), c * 2));

  // Fallback em JS só quando o navegador não tem scroll-driven animations
  useEffect(() => {
    const el = palco.current;
    if (!el || reduzMovimento()) return;
    if (typeof CSS !== "undefined" && CSS.supports("animation-timeline: view()")) return;

    let topo = 0;
    let altura = 0;
    const medir = () => {
      const r = el.getBoundingClientRect();
      topo = r.top + window.scrollY;
      altura = r.height;
    };
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    ro.observe(document.documentElement);

    const progresso = () => Math.min(1, Math.max(0, (tela.y + tela.vh - topo) / (tela.vh + altura)));
    let atual = progresso();
    const aplicar = () =>
      trilhos.current.forEach((t, i) => {
        if (!t) return;
        const [de, ate] = FAIXAS[i];
        t.style.transform = `translate3d(0, ${(de + (ate - de) * atual).toFixed(3)}%, 0)`;
      });
    aplicar();
    const loop = criarLoop(el, () => {
      const alvo = progresso();
      atual += (alvo - atual) * 0.09;
      aplicar();
      if (Math.abs(alvo - atual) < 0.0004) {
        atual = alvo;
        aplicar();
        return false; // dorme até o próximo scroll
      }
    });
    const parar = ouvirScroll(() => loop.acordar());
    return () => {
      parar();
      loop.destruir();
      ro.disconnect();
    };
  }, []);

  return (
    <div ref={palco} className="colunas-palco relative h-[100vh] min-h-[600px] overflow-hidden">
      <div className="grid h-full grid-cols-2 gap-4 px-6 lg:grid-cols-3 lg:gap-6 lg:px-10">
        {colunas.map((lista, c) => (
          <div key={c} className={`relative h-full overflow-hidden ${c === 2 ? "hidden lg:block" : ""}`}>
            <div
              ref={(el) => {
                trilhos.current[c] = el;
              }}
              className={`colunas-trilho colunas-trilho-${c}`}
              style={{ transform: `translate3d(0, ${FAIXAS[c][0]}%, 0)` }}
            >
              {[0, 1].map((copia) =>
                lista.map(({ item, i }) => (
                  <div key={`${copia}-${i}`} className="pb-4 lg:pb-6">
                    <button
                      type="button"
                      tabIndex={copia === 1 ? -1 : 0}
                      aria-hidden={copia === 1 || undefined}
                      aria-label={`Ver foto: ${item.titulo}`}
                      onClick={(e) => aoAbrir(i, e.currentTarget)}
                      className="group relative block aspect-[3/4] w-full overflow-hidden rounded-card bg-vinho focus-visible:ring-offset-vinho-escuro"
                    >
                      <Image
                        src={item.foto}
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 31vw, 46vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                      />
                      <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-vinho-escuro/80 to-transparent p-3 text-left font-serif text-[20px] italic text-creme opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 lg:text-[24px]">
                        {item.titulo}
                      </span>
                    </button>
                  </div>
                )),
              )}
            </div>
          </div>
        ))}
      </div>

      {/* fade em cima e embaixo */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[18%] bg-gradient-to-b from-vinho-escuro to-transparent" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[18%] bg-gradient-to-t from-vinho-escuro to-transparent" />
    </div>
  );
});
