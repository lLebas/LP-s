import Image from "next/image";
import { site } from "@/content/site";

type Foto = { src: string; alt: string };

/** Lista duplicada pra animação de -50% fechar o loop sem emenda. */
function Coluna({ fotos, direcao }: { fotos: Foto[]; direcao: "sobe" | "desce" }) {
  const lista = [...fotos, ...fotos];
  return (
    <div className="relative overflow-hidden">
      <div className={direcao === "sobe" ? "animate-sobe" : "animate-desce"}>
        {lista.map((f, i) => (
          <div key={`${f.src}-${i}`} className="pb-4" aria-hidden={i >= fotos.length || undefined}>
            <div className="relative aspect-[3/4] overflow-hidden rounded-card bg-vinho">
              <Image
                src={f.src}
                alt={i >= fotos.length ? "" : f.alt}
                fill
                sizes="(min-width: 1024px) 260px, 45vw"
                className="object-cover"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Galeria() {
  const { galeria } = site;
  return (
    <section id="clinica" className="overflow-hidden bg-vinho-escuro py-20 text-creme lg:py-0">
      <div className="container-site grid items-center gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
        <div className="reveal lg:py-28">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-rose">{galeria.rotulo}</p>
          <h2 className="titulo-secao mt-3 text-creme">{galeria.titulo}</h2>
          <p className="mt-5 max-w-md text-[17px] leading-relaxed text-creme/75">{galeria.texto}</p>
          <p className="mt-6 text-[14px] text-creme/60">
            {site.endereco.linha1}, {site.endereco.cidade}-{site.endereco.uf} · {site.endereco.observacao}
          </p>
        </div>

        <div className="galeria-mascara grid h-[520px] grid-cols-2 gap-4 lg:h-[680px]">
          <Coluna fotos={galeria.colunaA} direcao="sobe" />
          <Coluna fotos={galeria.colunaB} direcao="desce" />
        </div>
      </div>
    </section>
  );
}
