import { site } from "@/content/site";
import { QueroAvaliar } from "@/components/QueroAvaliar";

export function Procedimentos() {
  const { procedimentos } = site;
  return (
    <section id="procedimentos" className="bg-creme-200/60 py-20 lg:py-28">
      <div className="container-site">
        <div className="reveal max-w-2xl">
          <p className="rotulo">{procedimentos.rotulo}</p>
          <h2 className="titulo-secao mt-3">{procedimentos.titulo}</h2>
          <p className="mt-4 text-[17px] text-tinta-suave">{procedimentos.texto}</p>
        </div>

        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {procedimentos.itens.map((p, i) => (
            <li
              key={p.id}
              className={`reveal flex flex-col rounded-card border p-7 ${
                p.destaque ? "border-verde bg-verde text-creme" : "border-creme-300 bg-white"
              }`}
              style={{ "--atraso": `${(i % 3) * 100}ms` } as React.CSSProperties}
            >
              {p.destaque && (
                <span className="mb-4 self-start rounded-full bg-rose px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-vinho-escuro">
                  {procedimentos.seloDestaque}
                </span>
              )}
              <h3 className={`text-[28px] leading-tight ${p.destaque ? "text-creme" : ""}`}>{p.nome}</h3>
              <p className={`mt-3 flex-1 leading-relaxed ${p.destaque ? "text-creme/85" : "text-tinta-suave"}`}>
                {p.texto}
              </p>
              <QueroAvaliar
                procedimento={p.id}
                className={`mt-6 self-start px-6 py-2.5 ${p.destaque ? "btn-claro" : "btn-outline"}`}
              >
                {procedimentos.botao}
              </QueroAvaliar>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
