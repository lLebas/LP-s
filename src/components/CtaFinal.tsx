import { site } from "@/content/site";
import { BotaoAgendar } from "@/components/BotaoAgendar";

export function CtaFinal() {
  const { ctaFinal, ctas } = site;
  return (
    <section id="agendar-final" className="bg-vinho py-20 text-center text-creme lg:py-28">
      <div className="container-site reveal flex flex-col items-center">
        <p className="rotulo-claro">Agende</p>
        <h2 className="titulo-secao mt-3 max-w-3xl text-creme">{ctaFinal.titulo}</h2>
        <p className="mt-4 max-w-xl text-[17px] text-creme/85">{ctaFinal.texto}</p>
        <BotaoAgendar variante="claro" grande className="mt-10">
          {ctas.final}
        </BotaoAgendar>
      </div>
    </section>
  );
}
