"use client";

import { memo, useCallback, useRef, useState } from "react";
import dynamic from "next/dynamic";
import type { ItemGaleria } from "@/content/galeria";
import { GaleriaCarrossel } from "./GaleriaCarrossel";
import { ColunasOpostasLazy } from "@/components/efeitos/Lazy";

const FichaFoto = dynamic(() => import("./FichaFoto").then((m) => m.FichaFoto), { ssr: false });

/** Celular: carrossel. Desktop: colunas opostas. Os dois abrem a mesma ficha. */
export const GaleriaCliente = memo(function GaleriaCliente({ itens }: { itens: ItemGaleria[] }) {
  const [aberto, setAberto] = useState<number | null>(null);
  const origem = useRef<{ rect: DOMRect; botao: HTMLElement } | null>(null);

  const abrir = useCallback((i: number, botao: HTMLElement) => {
    origem.current = { rect: botao.getBoundingClientRect(), botao };
    setAberto(i);
  }, []);

  const fechar = useCallback(() => {
    setAberto(null);
    origem.current?.botao.focus({ preventScroll: true });
  }, []);

  return (
    <>
      <div className="md:hidden">
        <GaleriaCarrossel itens={itens} aoAbrir={abrir} />
      </div>
      <div className="hidden md:block">
        <ColunasOpostasLazy itens={itens} aoAbrir={abrir} />
      </div>
      {aberto !== null && (
        <FichaFoto itens={itens} inicial={aberto} origem={origem.current?.rect ?? null} aoFechar={fechar} />
      )}
    </>
  );
});
