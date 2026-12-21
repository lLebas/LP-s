"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { ItemGaleria } from "@/content/galeria";
import { loopVisivel, reduzMovimento } from "@/lib/efeitos";

/**
 * COLUNAS OPOSTAS
 * 3 colunas no desktop / 2 no celular, dentro da seção (100vh / 80vh).
 * Colunas alternadas sobem e descem guiadas pelo scroll da página, com inércia.
 * Clique numa foto abre a "ficha" (foto cresce até o centro, título em itálico, miniaturas).
 */

const VELOCIDADE = 0.55;
const INERCIA = 0.075;

function rotacionar<T>(lista: T[], n: number): T[] {
  const k = ((n % lista.length) + lista.length) % lista.length;
  return [...lista.slice(k), ...lista.slice(0, k)];
}

export function ColunasOpostas({ itens, nomeGigante }: { itens: ItemGaleria[]; nomeGigante: string }) {
  const palco = useRef<HTMLDivElement>(null);
  const trilhos = useRef<(HTMLDivElement | null)[]>([]);
  const [aberto, setAberto] = useState<number | null>(null);
  const origem = useRef<{ rect: DOMRect; botao: HTMLElement } | null>(null);

  const colunas = [0, 1, 2].map((c) => rotacionar(itens.map((item, i) => ({ item, i })), c * 2));

  useEffect(() => {
    const el = palco.current;
    if (!el || reduzMovimento()) return;
    let atual = window.scrollY * VELOCIDADE;
    const alturas: number[] = [];
    const medir = () =>
      trilhos.current.forEach((t, i) => {
        alturas[i] = t ? t.scrollHeight / 2 : 0;
      });
    medir();
    const ro = new ResizeObserver(medir);
    trilhos.current.forEach((t) => t && ro.observe(t));

    const parar = loopVisivel(el, () => {
      const alvo = window.scrollY * VELOCIDADE;
      atual += (alvo - atual) * INERCIA;
      trilhos.current.forEach((t, i) => {
        const H = alturas[i];
        if (!t || !H) return;
        const dir = i % 2 === 0 ? 1 : -1;
        const deslocamento = atual * dir + i * H * 0.31;
        const y = ((deslocamento % H) + H) % H;
        t.style.transform = `translate3d(0, ${(-y).toFixed(2)}px, 0)`;
      });
    });
    return () => {
      parar();
      ro.disconnect();
    };
  }, []);

  const abrir = (i: number, botao: HTMLElement) => {
    const img = botao.querySelector("img");
    origem.current = { rect: (img ?? botao).getBoundingClientRect(), botao };
    setAberto(i);
  };

  return (
    <>
      <div
        ref={palco}
        className="relative h-[80vh] min-h-[520px] overflow-hidden lg:h-[100vh] lg:min-h-[640px]"
      >
        <div className="grid h-full grid-cols-2 gap-3 px-3 sm:gap-4 sm:px-6 lg:grid-cols-3 lg:gap-6 lg:px-10">
          {colunas.map((lista, c) => (
            <div key={c} className={`relative h-full overflow-hidden ${c === 2 ? "hidden lg:block" : ""}`}>
              <div
                ref={(el) => {
                  trilhos.current[c] = el;
                }}
                className="will-change-transform"
              >
                {[0, 1].map((copia) =>
                  lista.map(({ item, i }) => (
                    <div key={`${copia}-${i}`} className="pb-3 sm:pb-4 lg:pb-6">
                      <button
                        type="button"
                        tabIndex={copia === 1 ? -1 : 0}
                        aria-hidden={copia === 1 || undefined}
                        aria-label={`Ver foto: ${item.titulo}`}
                        onClick={(e) => abrir(i, e.currentTarget)}
                        className="group relative block aspect-[3/4] w-full overflow-hidden rounded-card bg-vinho focus-visible:ring-offset-vinho-escuro"
                      >
                        <Image
                          src={item.foto}
                          alt=""
                          fill
                          sizes="(min-width: 1024px) 30vw, 46vw"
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
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[22%] bg-gradient-to-b from-vinho-escuro to-transparent" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[22%] bg-gradient-to-t from-vinho-escuro to-transparent" />

        {/* nome gigante, cortado no topo e no rodapé */}
        <p
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 -translate-y-[42%] select-none whitespace-nowrap text-center font-serif text-[clamp(72px,16vw,260px)] font-semibold leading-none tracking-tight text-creme"
        >
          {nomeGigante}
        </p>
        <p
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-[48%] select-none whitespace-nowrap text-center font-serif text-[clamp(72px,16vw,260px)] font-semibold italic leading-none tracking-tight text-rose"
        >
          {nomeGigante}
        </p>
      </div>

      {aberto !== null && (
        <FichaFoto
          itens={itens}
          inicial={aberto}
          origem={origem.current}
          aoFechar={() => {
            setAberto(null);
            origem.current?.botao.focus({ preventScroll: true });
          }}
        />
      )}
    </>
  );
}

function FichaFoto({
  itens,
  inicial,
  origem,
  aoFechar,
}: {
  itens: ItemGaleria[];
  inicial: number;
  origem: { rect: DOMRect } | null;
  aoFechar: () => void;
}) {
  const [atual, setAtual] = useState(inicial);
  const [visivel, setVisivel] = useState(false);
  const foto = useRef<HTMLDivElement>(null);
  const fecharBtn = useRef<HTMLButtonElement>(null);
  const fechando = useRef(false);
  const item = itens[atual];

  // FLIP: a foto sai do lugar clicado e cresce até o centro
  useEffect(() => {
    const el = foto.current;
    fecharBtn.current?.focus({ preventScroll: true });
    requestAnimationFrame(() => setVisivel(true));
    if (!el || !origem || reduzMovimento()) return;
    const fim = el.getBoundingClientRect();
    const de = origem.rect;
    el.animate(
      [
        {
          transform: `translate(${de.left - fim.left}px, ${de.top - fim.top}px) scale(${de.width / fim.width}, ${de.height / fim.height})`,
          borderRadius: "16px",
        },
        { transform: "none", borderRadius: "16px" },
      ],
      { duration: 600, easing: "cubic-bezier(.2,.7,.2,1)" },
    );
    // só na abertura
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fechar = useCallback(async () => {
    if (fechando.current) return;
    fechando.current = true;
    setVisivel(false);
    const el = foto.current;
    if (el && origem && !reduzMovimento() && atual === inicial) {
      const fim = el.getBoundingClientRect();
      const de = origem.rect;
      await el.animate(
        [
          { transform: "none" },
          {
            transform: `translate(${de.left - fim.left}px, ${de.top - fim.top}px) scale(${de.width / fim.width}, ${de.height / fim.height})`,
          },
        ],
        { duration: 450, easing: "cubic-bezier(.7,0,.2,1)", fill: "forwards" },
      ).finished;
    } else {
      await new Promise((r) => setTimeout(r, 250));
    }
    aoFechar();
  }, [aoFechar, atual, inicial, origem]);

  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "ArrowLeft") {
        e.preventDefault();
        void fechar();
      } else if (e.key === "ArrowRight") {
        setAtual((a) => (a + 1) % itens.length);
      }
    };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [fechar, itens.length]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={item.titulo}
      className="fixed inset-0 z-[150] overflow-y-auto overscroll-contain"
    >
      <div
        className={`absolute inset-0 bg-vinho-escuro/95 backdrop-blur-sm transition-opacity duration-300 ${visivel ? "opacity-100" : "opacity-0"}`}
        onClick={() => void fechar()}
      />
      <div className="relative mx-auto flex min-h-full max-w-[1100px] flex-col items-center gap-6 px-5 py-6 lg:flex-row lg:items-center lg:gap-14 lg:py-10">
        <button
          ref={fecharBtn}
          type="button"
          onClick={() => void fechar()}
          className="btn-outline-claro absolute left-5 top-5 z-10 min-h-[44px] px-4 py-2 lg:left-6 lg:top-6"
          aria-label="Fechar e voltar para a galeria"
        >
          <span aria-hidden="true">←</span> Voltar
        </button>

        <div
          ref={foto}
          className="relative mt-16 aspect-[3/4] w-full max-w-[min(440px,60vh)] shrink-0 overflow-hidden rounded-card bg-vinho shadow-[0_40px_80px_-30px_rgba(0,0,0,0.7)] lg:mt-0"
        >
          <Image key={item.foto} src={item.foto} alt={item.titulo} fill sizes="440px" className="object-cover" priority />
        </div>

        <div className={`w-full text-creme transition-[opacity,transform] duration-500 ${visivel ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"}`}>
          <p className="rotulo-claro">
            {String(atual + 1).padStart(2, "0")} / {String(itens.length).padStart(2, "0")}
          </p>
          <h3 className="mt-2 font-serif text-[44px] font-semibold italic leading-none text-creme lg:text-[64px]">
            {item.titulo}
          </h3>
          <p className="mt-4 max-w-md text-[16px] leading-relaxed text-creme/85">{item.legenda}</p>

          <ul className="mt-8 flex gap-2 overflow-x-auto pb-2 sem-barra" aria-label="Outras fotos">
            {itens.map((it, i) => (
              <li key={it.foto} className="shrink-0">
                <button
                  type="button"
                  onClick={() => setAtual(i)}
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
