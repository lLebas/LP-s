import Image from "next/image";
import { site } from "@/content/site";
import { BotaoAgendar } from "@/components/BotaoAgendar";

export function Sobre() {
  const { sobre, profissional, ctas } = site;
  return (
    <section id="sobre" className="bg-verde py-16 text-creme lg:py-24">
      <div className="container-site grid items-center gap-14 lg:grid-cols-[0.95fr_1.05fr] lg:gap-20">
        <div className="reveal relative mx-auto w-full max-w-[460px] px-3 sm:px-0">
          {/* moldura creme fina */}
          <div aria-hidden="true" className="absolute -inset-3 rounded-t-full border border-creme/60 sm:-inset-4" />
          <div className="relative aspect-[4/5] overflow-hidden rounded-t-full bg-vinho">
            <Image
              src={profissional.foto}
              alt={sobre.alt}
              fill
              sizes="(min-width: 1024px) 460px, 90vw"
              className="object-cover object-top"
            />
          </div>
          <p className="absolute -bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-creme-300 bg-papel px-5 py-2 text-[14px] font-semibold tracking-wide text-vinho shadow-[0_10px_24px_-12px_rgba(0,0,0,0.5)]">
            {profissional.registro}
          </p>
        </div>

        <div className="reveal">
          <p className="rotulo-claro">{sobre.rotulo}</p>
          <h2 className="titulo-secao mt-3 text-creme">{sobre.titulo}</h2>
          {sobre.paragrafos.map((p) => (
            <p key={p} className="mt-5 text-[17px] leading-relaxed text-creme/85">
              {p}
            </p>
          ))}
          <div className="mt-8 border-t border-creme/20 pt-6">
            <p className="font-serif text-[40px] font-semibold italic leading-none text-rose">{sobre.assinatura}</p>
            <p className="mt-2 text-[14px] text-creme/80">
              {profissional.titulo} · {profissional.registro} · {profissional.formacao}
            </p>
          </div>
          <BotaoAgendar variante="claro" className="mt-8">
            {ctas.sobre}
          </BotaoAgendar>
        </div>
      </div>
    </section>
  );
}
