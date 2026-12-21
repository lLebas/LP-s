import fs from "node:fs";
import path from "node:path";
import { site } from "@/content/site";
import {
  depoimentosTexto,
  depoimentosVideo,
  expectativas,
  expectativasTitulo,
  type Expectativa,
} from "@/content/depoimentos";
import { BotaoAgendar } from "@/components/BotaoAgendar";
import { CarrosselVideos, type CardVideo } from "@/components/depoimentos/CarrosselVideos";

/** O arquivo existe em /public? (checado no build: sem arquivo, o card fica só com o degradê) */
function existe(publico: string): boolean {
  try {
    return fs.existsSync(path.join(process.cwd(), "public", publico));
  } catch {
    return false;
  }
}

function IconeExpectativa({ tipo }: { tipo: Expectativa["icone"] }) {
  const comum = {
    viewBox: "0 0 32 32",
    className: "h-9 w-9 text-terracota",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.25,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  if (tipo === "conversa")
    return (
      <svg {...comum}>
        <path d="M5 8.5A3.5 3.5 0 0 1 8.5 5h15A3.5 3.5 0 0 1 27 8.5v9a3.5 3.5 0 0 1-3.5 3.5H14l-6 5v-5h.5A3.5 3.5 0 0 1 5 17.5Z" />
        <path d="M11 11.5h10M11 15h6" />
      </svg>
    );
  if (tipo === "espelho")
    return (
      <svg {...comum}>
        <ellipse cx="16" cy="13" rx="8" ry="9.5" />
        <path d="M16 22.5V28M11 28h10M12.5 9.5c.8-1.3 2-2 3.5-2" />
      </svg>
    );
  return (
    <svg {...comum}>
      <path d="M4 24c4-1 6-5 9-9s6-6 10-6" />
      <path d="M19 6.5 23 9l-2.5 4" />
      <circle cx="8" cy="22.5" r="1.2" />
      <circle cx="14.5" cy="14" r="1.2" />
      <path d="M4 28h24" />
    </svg>
  );
}

export function Depoimentos() {
  const { depoimentos, ctas } = site;
  const cards: CardVideo[] = depoimentosVideo.slice(0, 3).map((d) => ({
    ...d,
    temVideo: existe(d.video),
    temPoster: existe(d.poster),
  }));
  const temTextos = depoimentosTexto.length > 0;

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
        {temTextos ? (
          <ul className="mt-14 grid gap-4 md:grid-cols-3">
            {depoimentosTexto.map((d, i) => (
              <li
                key={i}
                className="reveal flex flex-col rounded-card bg-papel p-7 text-tinta"
                style={{ "--atraso": `${i * 80}ms` } as React.CSSProperties}
              >
                <span aria-hidden="true" className="font-serif text-6xl leading-none text-terracota">
                  “
                </span>
                <blockquote className="mt-1 flex-1 text-[17px] leading-relaxed text-tinta">{d.texto}</blockquote>
                <p className="mt-6 text-[15px] font-semibold text-tinta">{d.nome}</p>
                <p className="text-[14px] text-tinta-suave">{d.procedimento}</p>
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-16">
            <h3 className="reveal font-serif text-[32px] font-semibold leading-tight text-creme lg:text-[40px]">
              {expectativasTitulo}
            </h3>
            <ul className="mt-8 grid gap-4 md:grid-cols-3">
              {expectativas.map((e, i) => (
                <li
                  key={e.titulo}
                  className="reveal flex flex-col rounded-card bg-papel p-7 text-tinta"
                  style={{ "--atraso": `${i * 80}ms` } as React.CSSProperties}
                >
                  <IconeExpectativa tipo={e.icone} />
                  <h4 className="mt-5 font-serif text-[26px] font-semibold leading-tight text-tinta">{e.titulo}</h4>
                  <p className="mt-3 text-[16px] leading-relaxed text-tinta-suave">{e.texto}</p>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="reveal mt-10 flex justify-center">
          <BotaoAgendar variante="claro">{ctas.depoimentos}</BotaoAgendar>
        </div>
      </div>
    </section>
  );
}
