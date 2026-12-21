import fs from "node:fs";
import path from "node:path";
import { site } from "@/content/site";
import { depoimentosTexto, depoimentosVideo } from "@/content/depoimentos";
import { BotaoAgendar } from "@/components/BotaoAgendar";
import { CarrosselVideos, type CardVideo } from "@/components/depoimentos/CarrosselVideos";

/** O arquivo existe em /public? (checado no build: sem arquivo, o card fica desativado) */
function existe(publico: string): boolean {
  try {
    return fs.existsSync(path.join(process.cwd(), "public", publico));
  } catch {
    return false;
  }
}

export function Depoimentos() {
  const { depoimentos, ctas } = site;
  const cards: CardVideo[] = depoimentosVideo.map((d) => ({
    ...d,
    temVideo: existe(d.video),
    temPoster: existe(d.poster),
  }));

  return (
    <section id="depoimentos" className="bg-verde py-16 text-creme lg:py-24">
      <div className="container-site">
        <div className="reveal max-w-2xl">
          <p className="rotulo-claro">{depoimentos.rotulo}</p>
          <h2 className="titulo-secao mt-3 text-creme">{depoimentos.titulo}</h2>
        </div>
      </div>

      <CarrosselVideos cards={cards} />

      <div className="container-site">
        <ul className="mt-12 grid gap-4 md:grid-cols-3">
          {depoimentosTexto.map((d, i) => (
            <li
              key={i}
              className="reveal flex flex-col rounded-card bg-papel p-7 text-tinta"
              style={{ "--atraso": `${i * 80}ms` } as React.CSSProperties}
            >
              <span aria-hidden="true" className="font-serif text-6xl leading-none text-terracota">
                “
              </span>
              {d.texto ? (
                <>
                  <blockquote className="mt-1 flex-1 text-[17px] leading-relaxed text-tinta">{d.texto}</blockquote>
                  <p className="mt-6 text-[15px] font-semibold text-tinta">{d.nome}</p>
                </>
              ) : (
                <div aria-hidden="true" className="mt-2 flex-1">
                  {/* esqueleto elegante até ter o depoimento real */}
                  <div className="grid gap-3">
                    <span className="esqueleto h-3 w-full" />
                    <span className="esqueleto h-3 w-[92%]" />
                    <span className="esqueleto h-3 w-[78%]" />
                    <span className="esqueleto h-3 w-[40%]" />
                  </div>
                  <span className="esqueleto mt-8 block h-3 w-28" />
                </div>
              )}
              <p className="mt-2 text-[14px] text-tinta-suave">{d.procedimento}</p>
            </li>
          ))}
        </ul>
        <div className="reveal mt-10 flex justify-center">
          <BotaoAgendar variante="claro">{ctas.depoimentos}</BotaoAgendar>
        </div>
      </div>
    </section>
  );
}
