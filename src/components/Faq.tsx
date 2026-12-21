import { site } from "@/content/site";
import { BotaoAgendar } from "@/components/BotaoAgendar";
import { linkWhatsapp } from "@/lib/format";

export function respostasFaq() {
  const { faq, avaliacao } = site;
  return faq.itens.map((item) =>
    item.id === "primeira-avaliacao" && avaliacao.mostrarValor
      ? { ...item, resposta: `${item.resposta} A avaliação custa ${avaliacao.valor}, ${avaliacao.detalhe}.` }
      : item,
  );
}

export function Faq() {
  const { faq, ctas, contato } = site;
  const itens = respostasFaq();
  return (
    <section id="duvidas" className="bg-creme-200 py-16 lg:py-24">
      <div className="container-site grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <div className="reveal">
          <p className="rotulo">{faq.rotulo}</p>
          <h2 className="titulo-secao mt-3 text-tinta">{faq.titulo}</h2>
          <p className="mt-4 text-[16px] text-tinta-suave">
            Ficou alguma dúvida?{" "}
            <a
              href={linkWhatsapp(contato.whatsapp, contato.whatsappMensagem)}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-vinho underline underline-offset-4"
            >
              Fale no WhatsApp
            </a>
            .
          </p>
          <BotaoAgendar className="mt-8 hidden lg:inline-flex">{ctas.faq}</BotaoAgendar>
        </div>

        <div className="reveal grid gap-3">
          {itens.map((item) => (
            <details key={item.id} className="card group px-6 py-1">
              <summary className="flex cursor-pointer items-center justify-between gap-6 py-4 text-[17px] font-semibold leading-snug text-tinta">
                {item.pergunta}
                <span
                  aria-hidden="true"
                  className="faq-icone flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-creme-300 text-lg text-vinho transition-transform duration-300"
                >
                  +
                </span>
              </summary>
              <p className="pb-5 text-[16px] leading-relaxed text-tinta-suave">{item.resposta}</p>
            </details>
          ))}
          <BotaoAgendar className="mt-4 justify-self-start lg:hidden">{ctas.faq}</BotaoAgendar>
        </div>
      </div>
    </section>
  );
}
