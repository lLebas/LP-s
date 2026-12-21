"use client";

import { memo, useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { Certificado } from "@/content/certificados";

/** "Formação e certificados": cards pequenos; com imagem, o card abre a foto ampliada. */
export const Certificados = memo(function Certificados({ itens }: { itens: Certificado[] }) {
  const [aberto, setAberto] = useState<Certificado | null>(null);
  const origem = useRef<HTMLButtonElement | null>(null);

  return (
    <div className="mt-8">
      <p className="rotulo-claro">Formação e certificados</p>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {itens.map((c) => {
          const conteudo = (
            <>
              <span className="block text-[15px] font-semibold leading-snug text-creme">{c.titulo}</span>
              <span className="mt-1 block text-[13.5px] text-creme/75">
                {c.instituicao} · {c.ano}
              </span>
              {c.imagem && <span className="mt-2 block text-[13px] font-semibold text-rose">Ver certificado →</span>}
            </>
          );
          return (
            <li key={`${c.titulo}-${c.ano}`}>
              {c.imagem ? (
                <button
                  type="button"
                  onClick={(e) => {
                    origem.current = e.currentTarget;
                    setAberto(c);
                  }}
                  className="block w-full rounded-xl border border-creme/20 bg-creme/[0.06] p-4 text-left transition-colors hover:bg-creme/[0.12]"
                >
                  {conteudo}
                </button>
              ) : (
                <div className="rounded-xl border border-creme/20 bg-creme/[0.06] p-4">{conteudo}</div>
              )}
            </li>
          );
        })}
      </ul>
      {aberto?.imagem && (
        <ModalCertificado
          cert={aberto}
          aoFechar={() => {
            setAberto(null);
            origem.current?.focus({ preventScroll: true });
          }}
        />
      )}
    </div>
  );
});

function ModalCertificado({ cert, aoFechar }: { cert: Certificado; aoFechar: () => void }) {
  const [visivel, setVisivel] = useState(false);
  const fechar = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    requestAnimationFrame(() => setVisivel(true));
    fechar.current?.focus({ preventScroll: true });
    const tecla = (e: KeyboardEvent) => e.key === "Escape" && aoFechar();
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [aoFechar]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={cert.titulo}
      className={`fixed inset-0 z-[170] flex items-center justify-center p-4 transition-opacity duration-300 ${visivel ? "opacity-100" : "opacity-0"}`}
    >
      <div className="absolute inset-0 bg-tinta/90" onClick={aoFechar} />
      <div className="relative w-full max-w-[900px]">
        <button
          ref={fechar}
          type="button"
          onClick={aoFechar}
          aria-label="Fechar certificado"
          className="absolute -top-14 right-0 flex h-11 w-11 items-center justify-center rounded-full border border-creme/40 text-2xl text-creme hover:bg-creme hover:text-vinho"
        >
          ×
        </button>
        <div className="relative h-[min(80vh,700px)] w-full">
          <Image src={cert.imagem!} alt={`${cert.titulo}, ${cert.instituicao} (${cert.ano})`} fill sizes="(min-width: 900px) 900px, 100vw" className="object-contain" />
        </div>
        <p className="mt-3 text-center text-[14px] text-creme/80">
          {cert.titulo} · {cert.instituicao} · {cert.ano}
        </p>
      </div>
    </div>
  );
}
