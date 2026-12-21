import { site } from "@/content/site";
import { BotaoAgendar } from "@/components/BotaoAgendar";

export function ComoComecar() {
  const { comoComecar, avaliacao, ctas } = site;
  return (
    <section id="como-comecar" className="bg-creme py-16 lg:py-24">
      <div className="container-site">
        <div className="reveal max-w-2xl">
          <p className="rotulo">{comoComecar.rotulo}</p>
          <h2 className="titulo-secao mt-3 text-tinta">{comoComecar.titulo}</h2>
        </div>

        <ol className="mt-12 grid gap-4 md:grid-cols-3">
          {comoComecar.passos.map((p, i) => (
            <li
              key={p.titulo}
              className="reveal card relative p-7"
              style={{ "--atraso": `${i * 80}ms` } as React.CSSProperties}
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-verde-claro font-serif text-[22px] font-semibold text-verde">
                {i + 1}
              </span>
              <h3 className="mt-5 text-[28px] leading-tight text-tinta">{p.titulo}</h3>
              <p className="mt-2 leading-relaxed text-tinta-suave">{p.texto}</p>
              {i < comoComecar.passos.length - 1 && (
                <span
                  aria-hidden="true"
                  className="absolute -right-3 top-1/2 z-10 hidden h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full border border-creme-300 bg-creme text-vinho md:flex"
                >
                  →
                </span>
              )}
            </li>
          ))}
        </ol>

        <div className="reveal mt-10 flex flex-col items-start gap-6 rounded-card bg-vinho p-8 text-creme sm:p-12 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h3 className="text-[36px] leading-tight text-creme sm:text-5xl">{comoComecar.banner.titulo}</h3>
            <p className="mt-3 max-w-xl text-creme/85">{comoComecar.banner.texto}</p>
            {avaliacao.mostrarValor && (
              <p className="mt-4 inline-flex rounded-full bg-creme/10 px-3 py-1 text-[14px] font-semibold text-rose">
                {avaliacao.valor} · {avaliacao.detalhe}
              </p>
            )}
          </div>
          <BotaoAgendar variante="claro" className="shrink-0">
            {ctas.comoComecar}
          </BotaoAgendar>
        </div>
      </div>
    </section>
  );
}
