import Image from "next/image";
import { site } from "@/content/site";
import { LeadForm } from "@/components/LeadForm";

function Provas({ className = "" }: { className?: string }) {
  return (
    <ul className={`flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-x-6 ${className}`}>
      {site.hero.provas.map((p) => (
        <li key={p} className="flex items-center gap-2.5 text-[15px] font-medium text-tinta-suave">
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-verde-claro text-verde">
            <svg viewBox="0 0 12 12" className="h-2.5 w-2.5" fill="none" aria-hidden="true">
              <path d="M2 6.2 4.6 8.8 10 3.4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </span>
          {p}
        </li>
      ))}
    </ul>
  );
}

/** Título que entra palavra por palavra (blur → nítido). */
function TituloAnimado() {
  const { hero } = site;
  let i = 0;
  const palavras = (texto: string, classe = "") =>
    texto.split(" ").map((p) => {
      const atraso = i++ * 110;
      return (
        <span key={`${p}-${atraso}`} className={`palavra ${classe}`} style={{ "--atraso": `${atraso}ms` } as React.CSSProperties}>
          {p}
          {"\u00A0"}
        </span>
      );
    });
  return (
    <h1 className="text-[40px] leading-[1.04] text-tinta lg:text-[72px] lg:leading-[0.98]">
      <span className="sr-only">{`${hero.tituloLinha1} ${hero.tituloLinha2} ${hero.tituloDestaque}`}</span>
      <span aria-hidden="true">
        {palavras(hero.tituloLinha1)}
        <br />
        {palavras(hero.tituloLinha2)}
        {palavras(hero.tituloDestaque, "font-serif italic text-terracota")}
      </span>
    </h1>
  );
}

export function Hero() {
  const { hero, profissional } = site;
  return (
    <section
      id="inicio"
      className="relative overflow-hidden pb-12 pt-[76px] lg:pb-24 lg:pt-32"
      style={{
        background:
          "radial-gradient(70% 60% at 100% 0%, rgba(233,184,188,.15) 0%, rgba(233,184,188,.08) 45%, rgba(233,184,188,0) 75%), #FDF6EC",
      }}
    >
      <div className="container-site grid gap-5 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16">
        <div>
          {/* avatar + selo */}
          <div className="sobe-suave flex items-center gap-3">
            {/* avatar aproximado no rosto */}
            <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full border-2 border-papel bg-papel shadow-[0_4px_14px_-6px_rgba(43,26,28,0.5)]">
              <Image
                src={profissional.foto}
                alt=""
                fill
                sizes="240px"
                priority
                className="origin-[52%_20%] scale-[2.1] object-cover object-top"
              />
            </span>
            <div className="min-w-0">
              <p className="truncate text-[14px] font-semibold text-tinta">{hero.avatarLegenda}</p>
              <p className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-verde-claro px-2.5 py-0.5 text-[12.5px] font-semibold text-verde">
                <span className="h-1.5 w-1.5 rounded-full bg-verde" aria-hidden="true" />
                {hero.selo}
              </p>
            </div>
          </div>

          <div className="mt-4 lg:mt-7">
            <TituloAnimado />
          </div>

          <p className="mt-6 hidden max-w-[34rem] text-[18px] leading-relaxed text-tinta-suave lg:block">
            {hero.subtitulo}
          </p>

          <div className="mt-8 hidden lg:block">
            <a href="#protocolo" className="btn-outline">
              {hero.botaoSecundario}
              <span className="seta" aria-hidden="true">
                ↓
              </span>
            </a>
          </div>

          <Provas className="mt-10 hidden lg:flex" />
        </div>

        <div className="entra-direita">
          <LeadForm />
        </div>

        <Provas className="mt-2 lg:hidden" />
      </div>
    </section>
  );
}
