"use client";

import { useRef } from "react";

let podeTilt: boolean | null = null;

/** Item de lista com reveal por fora e tilt por dentro. Inclina o card até 4° seguindo o mouse (só desktop com mouse, sem reduced-motion). */
export function CardTilt({
  children,
  className = "",
  style,
}: {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}) {
  const ref = useRef<HTMLDivElement>(null);

  const pode = () =>
    (podeTilt ??=
      window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 1024px)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const quadro = useRef(0);
  const caixa = useRef<DOMRect | null>(null);

  return (
    <li className="reveal" style={style}>
      <div
      ref={ref}
      className={`tilt h-full ${className}`}
      onPointerMove={(e) => {
        const el = ref.current;
        if (!el || e.pointerType !== "mouse" || !pode()) return;
        // retângulo medido uma vez ao entrar (não a cada movimento); escreve 1x por frame
        const r = (caixa.current ??= el.getBoundingClientRect());
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        cancelAnimationFrame(quadro.current);
        quadro.current = requestAnimationFrame(() => {
          el.style.setProperty("--ry", `${(x * 8).toFixed(2)}deg`);
          el.style.setProperty("--rx", `${(-y * 8).toFixed(2)}deg`);
        });
      }}
      onPointerEnter={() => {
        caixa.current = null;
      }}
      onPointerLeave={() => {
        caixa.current = null;
        cancelAnimationFrame(quadro.current);
        ref.current?.style.setProperty("--rx", "0deg");
        ref.current?.style.setProperty("--ry", "0deg");
      }}
    >
      {children}
      </div>
    </li>
  );
}
