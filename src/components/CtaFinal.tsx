import { site } from "@/content/site";
import { LeadForm } from "@/components/LeadForm";

export function CtaFinal() {
  const { ctaFinal, hero } = site;
  return (
    <section id="agendar-final" className="relative overflow-hidden py-20 lg:py-28">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -left-32 top-10 h-[420px] w-[420px] rounded-full bg-rose/25 blur-3xl" />
      </div>
      <div className="container-site grid items-center gap-10 lg:grid-cols-[1fr_1fr] lg:gap-16">
        <div className="reveal">
          <p className="rotulo">Agende</p>
          <h2 className="titulo-secao mt-3">{ctaFinal.titulo}</h2>
          <p className="mt-4 text-[17px] text-tinta-suave">{ctaFinal.texto}</p>
          <ul className="mt-8 grid gap-3">
            {hero.provas.map((p) => (
              <li key={p} className="flex items-center gap-2.5 text-[15px] text-tinta-suave">
                <span className="h-1.5 w-1.5 rounded-full bg-terracota" aria-hidden="true" />
                {p}
              </li>
            ))}
          </ul>
        </div>
        <LeadForm id="form-final" titulo="Escolha seu horário" />
      </div>
    </section>
  );
}
