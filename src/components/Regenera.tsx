import { site } from "@/content/site";
import { QueroAvaliar } from "@/components/QueroAvaliar";

export function Regenera() {
  const { regenera } = site;
  return (
    <section id="protocolo" className="py-20 lg:py-28">
      <div className="container-site grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
        <div className="reveal">
          <p className="rotulo">{regenera.rotulo}</p>
          <h2 className="titulo-secao mt-3 text-vinho">{regenera.titulo}</h2>
          {regenera.texto.map((t) => (
            <p key={t} className="mt-5 text-[17px] leading-relaxed text-tinta-suave">
              {t}
            </p>
          ))}
          <QueroAvaliar procedimento="regenera360" className="btn-primario mt-8">
            {regenera.botao}
          </QueroAvaliar>
        </div>

        <ol className="grid gap-4">
          {regenera.beneficios.map((b, i) => (
            <li
              key={b.numero}
              className="reveal card flex gap-6 p-6 sm:p-8"
              style={{ "--atraso": `${i * 120}ms` } as React.CSSProperties}
            >
              <span className="font-serif text-5xl leading-none text-terracota" aria-hidden="true">
                {b.numero}
              </span>
              <div>
                <h3 className="text-2xl">{b.titulo}</h3>
                <p className="mt-2 leading-relaxed text-tinta-suave">{b.texto}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
