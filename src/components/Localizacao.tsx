import { site } from "@/content/site";
import { BotaoAgendar } from "@/components/BotaoAgendar";
import { PosterPanoLazy } from "@/components/efeitos/Lazy";

export function Localizacao() {
  const { localizacao, endereco, contato, ctas } = site;
  return (
    <section id="localizacao" className="overflow-x-clip bg-verde py-16 text-creme lg:py-24">
      <div className="container-site grid items-center gap-12 lg:grid-cols-[1fr_1fr] lg:gap-20">
        <div className="reveal">
          <p className="rotulo-claro">{localizacao.rotulo}</p>
          <h2 className="titulo-secao mt-3 text-creme">{localizacao.titulo}</h2>
          <p className="mt-5 text-[19px] font-semibold leading-snug text-creme">{endereco.completo}</p>
          <p className="mt-3 text-[17px] leading-relaxed text-creme/85">{localizacao.texto}</p>
          <p className="mt-2 text-[15px] text-creme/80">Pagamento: {contato.pagamento}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <BotaoAgendar variante="claro">{ctas.localizacao}</BotaoAgendar>
            <a href={endereco.comoChegar} target="_blank" rel="noopener noreferrer" className="btn-outline-claro">
              {localizacao.comoChegar}
            </a>
          </div>
        </div>
        <div className="reveal">
          <PosterPanoLazy />
        </div>
      </div>
    </section>
  );
}
