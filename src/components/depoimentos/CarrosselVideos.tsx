"use client";

import { memo, useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { DepoimentoVideo } from "@/content/depoimentos";

export type CardVideo = DepoimentoVideo & { temVideo: boolean; temPoster: boolean };

/**
 * Carrossel horizontal de vídeos verticais (9:16, estilo Reels).
 * Scroll-snap; setas no desktop. Cada card mostra a capa com play; ao clicar toca inline,
 * com som e controles. Só um vídeo toca por vez. preload="none": nada baixa antes do clique.
 */
export const CarrosselVideos = memo(function CarrosselVideos({ cards }: { cards: CardVideo[] }) {
  const trilho = useRef<HTMLUListElement>(null);
  const [tocando, setTocando] = useState<number | null>(null);
  const [bordas, setBordas] = useState({ inicio: true, fim: false });

  // setas habilitadas conforme a posição (scroll do próprio trilho, 1x por frame)
  useEffect(() => {
    const el = trilho.current;
    if (!el) return;
    let agendado = false;
    const medir = () => {
      agendado = false;
      const inicio = el.scrollLeft < 8;
      const fim = el.scrollLeft + el.clientWidth > el.scrollWidth - 8;
      setBordas((b) => (b.inicio === inicio && b.fim === fim ? b : { inicio, fim }));
    };
    const rolar = () => {
      if (agendado) return;
      agendado = true;
      requestAnimationFrame(medir);
    };
    medir();
    el.addEventListener("scroll", rolar, { passive: true });
    const ro = new ResizeObserver(rolar);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", rolar);
      ro.disconnect();
    };
  }, []);

  const mover = (dir: 1 | -1) => {
    const el = trilho.current;
    const card = el?.firstElementChild as HTMLElement | null;
    if (!el || !card) return;
    el.scrollBy({ left: dir * (card.offsetWidth + 16) * 2, behavior: "smooth" });
  };

  const aoTocar = useCallback((i: number | null) => setTocando(i), []);

  return (
    <div className="relative mt-10">
      <ul
        ref={trilho}
        aria-label="Vídeos de depoimentos"
        className="sem-barra flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain scroll-px-5 px-5 pb-2 md:scroll-px-[max(2.5rem,calc((100vw-1200px)/2+2.5rem))] md:px-[max(2.5rem,calc((100vw-1200px)/2+2.5rem))]"
      >
        {cards.map((c, i) => (
          <li key={c.video} className="w-[62vw] max-w-[280px] shrink-0 snap-start sm:w-[240px] lg:w-[260px]">
            <CardDepoimento card={c} indice={i} ativo={tocando === i} aoTocar={aoTocar} />
          </li>
        ))}
      </ul>

      <div className="container-site mt-5 hidden justify-end gap-3 md:flex">
        <button
          type="button"
          onClick={() => mover(-1)}
          disabled={bordas.inicio}
          aria-label="Vídeos anteriores"
          className="btn-outline-claro min-h-[44px] px-4 py-2 disabled:pointer-events-none disabled:opacity-35"
        >
          <span aria-hidden="true">←</span>
        </button>
        <button
          type="button"
          onClick={() => mover(1)}
          disabled={bordas.fim}
          aria-label="Próximos vídeos"
          className="btn-outline-claro min-h-[44px] px-4 py-2 disabled:pointer-events-none disabled:opacity-35"
        >
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </div>
  );
});

const CardDepoimento = memo(function CardDepoimento({
  card,
  indice,
  ativo,
  aoTocar,
}: {
  card: CardVideo;
  indice: number;
  ativo: boolean;
  aoTocar: (i: number | null) => void;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [iniciado, setIniciado] = useState(false);

  // outro vídeo começou: este pausa
  useEffect(() => {
    if (!ativo) video.current?.pause();
  }, [ativo]);

  const tocar = () => {
    if (!card.temVideo) return;
    setIniciado(true);
    aoTocar(indice);
    requestAnimationFrame(() => void video.current?.play().catch(() => {}));
  };

  const fundo =
    indice % 3 === 0
      ? "from-vinho to-vinho-escuro"
      : indice % 3 === 1
        ? "from-terracota/90 to-vinho"
        : "from-[#3d5240] to-vinho-escuro";

  return (
    <div className={`relative aspect-[9/16] w-full overflow-hidden rounded-card bg-gradient-to-b ${fundo}`}>
      {card.temVideo && iniciado ? (
        <video
          ref={video}
          src={card.video}
          poster={card.temPoster ? card.poster : undefined}
          preload="none"
          controls
          playsInline
          className="absolute inset-0 h-full w-full bg-tinta object-cover"
          onPlay={() => aoTocar(indice)}
          onEnded={() => aoTocar(null)}
        />
      ) : (
        <button
          type="button"
          onClick={tocar}
          disabled={!card.temVideo}
          aria-label={card.temVideo ? `Assistir depoimento: ${card.procedimento}` : `Vídeo em breve: ${card.procedimento}`}
          className="group absolute inset-0 flex items-center justify-center disabled:cursor-default"
        >
          {card.temPoster && (
            <Image src={card.poster} alt="" fill sizes="(min-width: 1024px) 260px, (min-width: 640px) 240px, 62vw" className="object-cover" />
          )}
          <span
            aria-hidden="true"
            className={`relative flex h-16 w-16 items-center justify-center rounded-full border transition-transform duration-300 ${
              card.temVideo
                ? "border-creme/80 bg-creme/90 text-vinho group-hover:scale-110"
                : "border-creme/30 bg-creme/10 text-creme/45"
            }`}
          >
            <svg viewBox="0 0 24 24" className="ml-1 h-6 w-6" fill="currentColor">
              <path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5Z" />
            </svg>
          </span>
          {card.temVideo && (
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-tinta/70 to-transparent p-4 text-left">
              <span className="block text-[15px] font-semibold text-creme">{card.nome}</span>
              <span className="block text-[13px] text-creme/80">{card.procedimento}</span>
            </span>
          )}
        </button>
      )}
    </div>
  );
});
