import { site } from "@/content/site";
import { BotaoAgendar } from "@/components/BotaoAgendar";

export function Depoimentos() {
  const { depoimentos, ctas } = site;
  return (
    <section id="depoimentos" className="bg-creme py-16 lg:py-24">
      <div className="container-site">
        <div className="reveal max-w-2xl">
          <p className="rotulo">{depoimentos.rotulo}</p>
          <h2 className="titulo-secao mt-3 text-tinta">{depoimentos.titulo}</h2>
        </div>
        <ul className="mt-12 grid gap-4 md:grid-cols-3">
          {depoimentos.itens.map((d, i) => (
            <li
              key={i}
              className="reveal card flex flex-col p-7"
              style={{ "--atraso": `${i * 80}ms` } as React.CSSProperties}
            >
              <span aria-hidden="true" className="font-serif text-6xl leading-none text-terracota">
                “
              </span>
              <blockquote className="mt-1 flex-1 text-[17px] leading-relaxed text-tinta">{d.texto}</blockquote>
              <p className="mt-6 text-[15px] font-semibold text-tinta">{d.nome}</p>
              <p className="text-[14px] text-tinta-suave">{d.detalhe}</p>
            </li>
          ))}
        </ul>
        <div className="reveal mt-10 flex justify-center">
          <BotaoAgendar>{ctas.depoimentos}</BotaoAgendar>
        </div>
      </div>
    </section>
  );
}
