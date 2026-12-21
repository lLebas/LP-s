import { site } from "@/content/site";

export function respostasFaq() {
  const { faq, avaliacao } = site;
  return faq.itens.map((item) =>
    item.id === "primeira-avaliacao" && avaliacao.mostrarValor
      ? { ...item, resposta: `${item.resposta} A avaliação custa ${avaliacao.valor}, ${avaliacao.detalhe}.` }
      : item,
  );
}

export function Faq() {
  const { faq } = site;
  const itens = respostasFaq();
  return (
    <section id="duvidas" className="bg-creme-200/60 py-20 lg:py-28">
      <div className="container-site grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <div className="reveal">
          <p className="rotulo">{faq.rotulo}</p>
          <h2 className="titulo-secao mt-3">{faq.titulo}</h2>
          <p className="mt-4 text-tinta-suave">
            Ficou alguma dúvida?{" "}
            <a
              href={`https://wa.me/${site.contato.whatsapp}?text=${encodeURIComponent(site.contato.whatsappMensagem)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-vinho underline underline-offset-4"
            >
              Fale no WhatsApp
            </a>
            .
          </p>
        </div>

        <div className="reveal grid gap-3">
          {itens.map((item) => (
            <details key={item.id} className="card group px-6 py-1">
              <summary className="flex cursor-pointer items-center justify-between gap-6 py-4 font-serif text-[22px] leading-snug text-tinta">
                {item.pergunta}
                <span
                  aria-hidden="true"
                  className="faq-icone flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-creme-300 text-lg text-vinho transition-transform duration-300"
                >
                  +
                </span>
              </summary>
              <p className="pb-5 leading-relaxed text-tinta-suave">{item.resposta}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
