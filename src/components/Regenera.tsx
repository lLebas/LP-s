import { site } from "@/content/site";
import { BotaoAgendar } from "@/components/BotaoAgendar";
import { BordaOrganica } from "@/components/efeitos/BordaOrganica";

export function Regenera() {
  const { regenera, ctas } = site;
  return (
    <section id="protocolo" className="relative z-10 bg-verde pb-20 pt-16 text-creme lg:pb-28 lg:pt-20">
      <BordaOrganica cor="#2E3D30" />
      <div className="container-site grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
        <div className="reveal">
          <p className="rotulo-claro">{regenera.rotulo}</p>
          <h2 className="titulo-secao mt-3 text-creme">{regenera.titulo}</h2>
          {regenera.texto.map((t) => (
            <p key={t} className="mt-5 text-[17px] leading-relaxed text-creme/85">
              {t}
            </p>
          ))}
          <BotaoAgendar variante="claro" procedimento="regenera360" className="mt-8">
            {ctas.regenera}
          </BotaoAgendar>
        </div>

        <ol className="grid gap-4">
          {regenera.beneficios.map((b, i) => (
            <li
              key={b.numero}
              className="reveal flex gap-6 rounded-card border border-creme/15 bg-creme/[0.06] p-6 sm:p-8"
              style={{ "--atraso": `${i * 80}ms` } as React.CSSProperties}
            >
              <span className="font-serif text-5xl font-semibold leading-none text-rose" aria-hidden="true">
                {b.numero}
              </span>
              <div>
                <h3 className="text-[30px] leading-tight text-creme">{b.titulo}</h3>
                <p className="mt-2 leading-relaxed text-creme/80">{b.texto}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
