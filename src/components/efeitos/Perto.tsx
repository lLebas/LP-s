"use client";

import { memo, useEffect, useRef, useState } from "react";

/**
 * Só monta `children` quando a seção (o elemento pai) chega a ~1 tela de distância.
 * Antes disso mostra `reserva` (com o mesmo tamanho, pra não pular o layout).
 */
export const Perto = memo(function Perto({
  children,
  reserva = null,
  margem = "100% 0px",
}: {
  children: React.ReactNode;
  reserva?: React.ReactNode;
  margem?: string;
}) {
  const sentinela = useRef<HTMLSpanElement>(null);
  const [perto, setPerto] = useState(false);

  useEffect(() => {
    const alvo = sentinela.current?.parentElement;
    if (!alvo) return;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setPerto(true);
          obs.disconnect();
        }
      },
      { rootMargin: margem },
    );
    obs.observe(alvo);
    return () => obs.disconnect();
  }, [margem]);

  return (
    <>
      <span ref={sentinela} hidden />
      {perto ? children : reserva}
    </>
  );
});
