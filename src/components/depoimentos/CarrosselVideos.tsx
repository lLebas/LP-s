"use client";

import { memo, useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { DepoimentoVideo } from "@/content/depoimentos";

export type CardVideo = DepoimentoVideo & { temVideo: boolean; temPoster: boolean };

/**
 * 3 vídeos verticais (9:16, estilo Reels).
 * Desktop: os 3 centralizados, sem setas. Celular: carrossel com swipe (scroll-snap).
 * Cada card mostra a capa (ou o degradê) com play; ao clicar toca inline com som e controles.
 * Só um vídeo toca por vez. preload="none": nada baixa antes do clique.
 */
export const CarrosselVideos = memo(function CarrosselVideos({ cards }: { cards: CardVideo[] }) {
  const [tocando, setTocando] = useState<number | null>(null);
  const aoTocar = useCallback((i: number | null) => setTocando(i), []);

  return (
    <ul
      aria-label="Vídeos de depoimentos"
      className="sem-barra mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain scroll-px-5 px-5 pb-2 md:justify-center md:gap-6 md:overflow-visible md:px-8"
    >
      {cards.map((c, i) => (
        <li key={c.video} className="w-[66vw] max-w-[280px] shrink-0 snap-center md:w-[260px] md:max-w-none lg:w-[280px]">
          <CardDepoimento card={c} indice={i} ativo={tocando === i} aoTocar={aoTocar} />
          <p className="mt-3 text-[15px] font-semibold text-creme">{c.nome}</p>
          <p className="text-[14px] text-creme/75">{c.procedimento}</p>
        </li>
      ))}
    </ul>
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
        : "from-[#4a5e4c] to-vinho-escuro";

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
          aria-label={`${card.temVideo ? "Assistir" : "Vídeo em breve"}: ${card.nome}, ${card.procedimento}`}
          className="group absolute inset-0 flex items-center justify-center disabled:cursor-default"
        >
          {card.temPoster && (
            <Image src={card.poster} alt="" fill sizes="(min-width: 1024px) 280px, (min-width: 768px) 260px, 66vw" className="object-cover" />
          )}
          <span
            aria-hidden="true"
            className="relative flex h-16 w-16 items-center justify-center rounded-full border border-creme/70 bg-creme/15 text-creme transition-transform duration-300 group-enabled:group-hover:scale-110"
          >
            <svg viewBox="0 0 24 24" className="ml-1 h-6 w-6" fill="currentColor">
              <path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5Z" />
            </svg>
          </span>
        </button>
      )}
    </div>
  );
});
