import { site } from "@/content/site";
import { BotaoAgendar } from "@/components/BotaoAgendar";
import { CardTilt } from "@/components/CardTilt";

export function Procedimentos() {
  const { procedimentos, ctas } = site;
  return (
    <section id="procedimentos" className="bg-vinho py-16 text-creme lg:py-24">
      <div className="container-site">
        <div className="reveal max-w-2xl">
          <p className="rotulo-claro">{procedimentos.rotulo}</p>
          <h2 className="titulo-secao mt-3 text-creme">{procedimentos.titulo}</h2>
          <p className="mt-4 text-[17px] text-creme/85">{procedimentos.texto}</p>
        </div>

        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {procedimentos.itens.map((p, i) => (
            <CardTilt
              key={p.id}
              className={`flex flex-col rounded-card border p-7 ${
                p.destaque ? "border-verde bg-verde text-creme" : "border-creme-300 bg-papel text-tinta"
              }`}
              style={{ "--atraso": `${i * 80}ms` } as React.CSSProperties}
            >
              {p.destaque && (
                <span className="mb-4 self-start rounded-full bg-rose px-3 py-1 text-[12px] font-bold uppercase tracking-[0.14em] text-vinho-escuro">
                  {procedimentos.seloDestaque}
                </span>
              )}
              <h3 className={`text-[30px] leading-tight ${p.destaque ? "text-creme" : "text-tinta"}`}>{p.nome}</h3>
              <p className={`mt-3 flex-1 leading-relaxed ${p.destaque ? "text-creme/85" : "text-tinta-suave"}`}>
                {p.texto}
              </p>
              <BotaoAgendar
                procedimento={p.id}
                variante={p.destaque ? "claro" : "outline"}
                className="mt-6 self-start px-6 py-2.5"
              >
                {ctas.procedimento}
              </BotaoAgendar>
            </CardTilt>
          ))}
        </ul>
      </div>
    </section>
  );
}
