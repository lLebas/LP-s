import { site } from "@/content/site";
import { galeria } from "@/content/galeria";
import { ColunasOpostas } from "@/components/efeitos/ColunasOpostas";

export function Galeria() {
  const { galeria: textos, endereco } = site;
  return (
    <section id="clinica" className="bg-vinho-escuro text-creme">
      <div className="container-site reveal pb-10 pt-16 lg:pt-24">
        <div className="grid gap-6 lg:grid-cols-[1fr_1fr] lg:items-end">
          <div>
            <p className="rotulo-claro">{textos.rotulo}</p>
            <h2 className="titulo-secao mt-3 text-creme">{textos.titulo}</h2>
          </div>
          <div>
            <p className="text-[17px] leading-relaxed text-creme/85">{textos.texto}</p>
            <p className="mt-3 text-[14px] text-creme/75">{endereco.completo}</p>
          </div>
        </div>
      </div>
      <ColunasOpostas itens={galeria} nomeGigante={textos.nomeGigante} />
    </section>
  );
}
