import { site } from "@/content/site";

export function Depoimentos() {
  const { depoimentos } = site;
  return (
    <section id="depoimentos" className="py-20 lg:py-28">
      <div className="container-site">
        <div className="reveal max-w-2xl">
          <p className="rotulo">{depoimentos.rotulo}</p>
          <h2 className="titulo-secao mt-3">{depoimentos.titulo}</h2>
        </div>
        <ul className="mt-12 grid gap-4 md:grid-cols-3">
          {depoimentos.itens.map((d, i) => (
            <li
              key={i}
              className="reveal card flex flex-col p-7"
              style={{ "--atraso": `${i * 120}ms` } as React.CSSProperties}
            >
              <span aria-hidden="true" className="font-serif text-6xl leading-none text-rose">
                “
              </span>
              <blockquote className="mt-1 flex-1 font-serif text-[22px] italic leading-snug text-tinta">
                {d.texto}
              </blockquote>
              <p className="mt-6 text-[15px] font-semibold text-tinta">{d.nome}</p>
              <p className="text-[13px] text-tinta-muted">{d.detalhe}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
