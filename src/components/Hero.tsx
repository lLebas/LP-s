import { site } from "@/content/site";
import { LeadForm } from "@/components/LeadForm";

function Provas({ className = "" }: { className?: string }) {
  return (
    <ul className={`flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-x-6 ${className}`}>
      {site.hero.provas.map((p) => (
        <li key={p} className="flex items-center gap-2.5 text-[14px] font-medium text-tinta-suave">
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

export function Hero() {
  const { hero } = site;
  return (
    <section id="inicio" className="relative overflow-hidden pb-14 pt-20 lg:pb-24 lg:pt-32">
      {/* manchas suaves de fundo */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-rose/30 blur-3xl" />
        <div className="absolute -left-40 top-1/2 h-[420px] w-[420px] rounded-full bg-verde-claro/70 blur-3xl" />
      </div>

      <div className="container-site grid gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full bg-verde-claro px-3.5 py-1.5 text-[12px] font-semibold text-verde sm:text-[13px]">
            <span className="h-1.5 w-1.5 rounded-full bg-verde" aria-hidden="true" />
            {hero.selo}
          </p>

          <h1 className="mt-4 text-[40px] leading-[1.02] lg:mt-6 lg:text-[72px] lg:leading-[0.98]">
            {hero.tituloLinha1}
            <br />
            {hero.tituloLinha2} <em className="font-serif italic text-terracota">{hero.tituloDestaque}</em>
          </h1>

          <p className="mt-3 text-[16px] leading-relaxed text-tinta-suave lg:hidden">{hero.fraseMobile}</p>

          <p className="mt-6 hidden max-w-[34rem] text-lg leading-relaxed text-tinta-suave lg:block">
            {hero.subtitulo}
          </p>

          <div className="mt-8 hidden lg:block">
            <a href="#protocolo" className="btn-outline">
              {hero.botaoSecundario}
            </a>
          </div>

          <Provas className="mt-10 hidden lg:flex" />
        </div>

        <div id="agendar">
          <LeadForm id="form-hero" />
        </div>

        <Provas className="lg:hidden" />
      </div>
    </section>
  );
}
