"use client";

import dynamic from "next/dynamic";
import { Perto } from "@/components/efeitos/Perto";
import { BordaEstatica } from "@/components/efeitos/BordaEstatica";
import { PosterEstatico } from "@/components/efeitos/PosterEstatico";
import type { ItemGaleria } from "@/content/galeria";

/**
 * Efeitos pesados: carregados com next/dynamic (ssr: false) e montados só quando
 * a seção chega a ~1 tela de distância. Até lá, mostram a versão estática.
 */

const BordaGL = dynamic(() => import("./BordaOrganica").then((m) => m.BordaOrganica), { ssr: false });
const Colunas = dynamic(() => import("./ColunasOpostas").then((m) => m.ColunasOpostas), { ssr: false });
const Poster = dynamic(() => import("./PosterPano").then((m) => m.PosterPano), {
  ssr: false,
  loading: () => <PosterEstatico />,
});

export function BordaOrganicaLazy({ cor }: { cor: string }) {
  return (
    <Perto reserva={<BordaEstatica cor={cor} />}>
      <BordaGL cor={cor} />
    </Perto>
  );
}

export function ColunasOpostasLazy({
  itens,
  aoAbrir,
}: {
  itens: ItemGaleria[];
  aoAbrir: (i: number, origem: HTMLElement) => void;
}) {
  return (
    <Perto reserva={<div className="h-[100vh] min-h-[600px]" />}>
      <Colunas itens={itens} aoAbrir={aoAbrir} />
    </Perto>
  );
}

export function PosterPanoLazy() {
  return (
    <Perto reserva={<PosterEstatico />}>
      <Poster />
    </Perto>
  );
}
