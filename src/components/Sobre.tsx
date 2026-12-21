import Image from "next/image";
import { site } from "@/content/site";

export function Sobre() {
  const { sobre, profissional } = site;
  return (
    <section id="sobre" className="bg-creme-200/60 py-20 lg:py-28">
      <div className="container-site grid items-center gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
        <div className="reveal relative mx-auto w-full max-w-[420px]">
          <div
            aria-hidden="true"
            className="absolute -inset-3 rounded-t-full border border-terracota/30 sm:-inset-4"
          />
          <div className="relative aspect-[4/5] overflow-hidden rounded-t-full bg-creme-300">
            <Image
              src={sobre.imagem}
              alt={sobre.alt}
              fill
              sizes="(min-width: 1024px) 420px, 90vw"
              className="object-cover"
            />
          </div>
        </div>

        <div className="reveal">
          <p className="rotulo">{sobre.rotulo}</p>
          <h2 className="titulo-secao mt-3">{sobre.titulo}</h2>
          {sobre.paragrafos.map((p) => (
            <p key={p} className="mt-5 text-[17px] leading-relaxed text-tinta-suave">
              {p}
            </p>
          ))}
          <div className="mt-8 border-t border-creme-300 pt-6">
            <p className="font-serif text-4xl italic text-vinho">{sobre.assinatura}</p>
            <p className="mt-1 text-[14px] text-tinta-muted">
              {profissional.titulo} · {profissional.registro} · {profissional.formacao}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
