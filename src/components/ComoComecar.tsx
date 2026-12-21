import { site } from "@/content/site";

export function ComoComecar() {
  const { comoComecar, avaliacao } = site;
  return (
    <section id="como-comecar" className="py-20 lg:py-28">
      <div className="container-site">
        <div className="reveal max-w-2xl">
          <p className="rotulo">{comoComecar.rotulo}</p>
          <h2 className="titulo-secao mt-3">{comoComecar.titulo}</h2>
        </div>

        <ol className="mt-12 grid gap-4 md:grid-cols-3">
          {comoComecar.passos.map((p, i) => (
            <li
              key={p.titulo}
              className="reveal card relative p-7"
              style={{ "--atraso": `${i * 120}ms` } as React.CSSProperties}
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-verde-claro font-serif text-xl font-semibold text-verde">
                {i + 1}
              </span>
              <h3 className="mt-5 text-[26px] leading-tight">{p.titulo}</h3>
              <p className="mt-2 leading-relaxed text-tinta-suave">{p.texto}</p>
              {i < comoComecar.passos.length - 1 && (
                <span
                  aria-hidden="true"
                  className="absolute -right-3 top-1/2 hidden h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full border border-creme-300 bg-creme text-vinho md:flex"
                >
                  →
                </span>
              )}
            </li>
          ))}
        </ol>

        <div className="reveal mt-10 flex flex-col items-start gap-6 overflow-hidden rounded-card bg-vinho p-8 text-creme sm:p-12 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h3 className="text-4xl text-creme sm:text-5xl">{comoComecar.banner.titulo}</h3>
            <p className="mt-3 max-w-xl text-creme/80">{comoComecar.banner.texto}</p>
            {avaliacao.mostrarValor && (
              <p className="mt-4 inline-flex rounded-full bg-creme/10 px-3 py-1 text-[13px] font-semibold text-rose">
                {avaliacao.valor} · {avaliacao.detalhe}
              </p>
            )}
          </div>
          <a href="#agendar" className="btn-claro shrink-0">
            {comoComecar.banner.botao}
          </a>
        </div>
      </div>
    </section>
  );
}
