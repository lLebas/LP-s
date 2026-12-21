"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { site } from "@/content/site";
import { fichaTextos } from "@/content/ficha";
import { leadSalvoSchema, type LeadSalvo } from "@/lib/schemas";
import { rotuloCompleto } from "@/lib/agenda";
import { primeiroNome } from "@/lib/format";
import { lerLead } from "@/lib/tracking";
import { FichaForm } from "@/components/FichaForm";

const CHAVE_FICHA = "bia:ficha-enviada";

export function AgendamentoCliente() {
  const [lead, setLead] = useState<LeadSalvo | null | undefined>(undefined);
  const [fichaAberta, setFichaAberta] = useState(false);
  const [fichaEnviada, setFichaEnviada] = useState(false);
  const fichaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const parsed = leadSalvoSchema.safeParse(lerLead());
    setLead(parsed.success ? parsed.data : null);
    try {
      setFichaEnviada(sessionStorage.getItem(CHAVE_FICHA) === "1");
    } catch {
      /* ignora */
    }
  }, []);

  useEffect(() => {
    if (fichaAberta) {
      const reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      fichaRef.current?.scrollIntoView({ behavior: reduzido ? "auto" : "smooth", block: "start" });
    }
  }, [fichaAberta]);

  if (lead === undefined) {
    return <div className="card h-48 animate-pulse bg-creme-200" aria-busy="true" />;
  }

  if (lead === null) {
    return (
      <div className="card p-8 text-center sm:p-12">
        <h1 className="text-4xl">Vamos agendar sua avaliação?</h1>
        <p className="mt-3 text-tinta-suave">
          Não encontramos um pedido nesta sessão. Escolha seu dia e horário no formulário.
        </p>
        <Link href="/#agendar" className="btn-primario mt-8">
          Ir para o formulário
        </Link>
      </div>
    );
  }

  const aoEnviar = () => {
    setFichaEnviada(true);
    setFichaAberta(false);
    try {
      sessionStorage.setItem(CHAVE_FICHA, "1");
    } catch {
      /* ignora */
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="grid gap-5">
      <section className="card p-7 sm:p-10" aria-live="polite">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-verde-claro text-verde" aria-hidden="true">
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none">
            <path d="M5 12.5 9.5 17 19 7.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <h1 className="mt-5 text-4xl leading-tight sm:text-5xl">Pedido recebido, {primeiroNome(lead.nome)}!</h1>
        <p className="mt-3 text-[17px] leading-relaxed text-tinta-suave">
          Você pediu uma conversa de 20 min na{" "}
          <strong className="font-semibold text-tinta">{rotuloCompleto(lead.data, lead.hora)}</strong>. A Dra.{" "}
          {site.profissional.primeiroNome} confirma pelo WhatsApp.
        </p>
      </section>

      {fichaEnviada ? (
        <section className="rounded-card bg-verde p-7 text-creme sm:p-10" role="status">
          <h2 className="text-3xl text-creme sm:text-4xl">{fichaTextos.sucessoTitulo}</h2>
          <p className="mt-2 text-creme/80">{fichaTextos.sucessoTexto}</p>
        </section>
      ) : (
        !fichaAberta && (
          <section className="rounded-card bg-vinho p-7 text-creme sm:p-10">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-rose">{fichaTextos.card.rotulo}</p>
            <h2 className="mt-3 text-3xl leading-tight text-creme sm:text-4xl">{fichaTextos.card.titulo}</h2>
            <button type="button" className="btn-claro mt-6" onClick={() => setFichaAberta(true)}>
              {fichaTextos.card.botao}
            </button>
          </section>
        )
      )}

      {fichaAberta && !fichaEnviada && (
        <div ref={fichaRef} className="scroll-mt-6">
          <FichaForm lead={lead} aoEnviar={aoEnviar} />
        </div>
      )}

      <p className="mt-4 text-center text-[14px] text-tinta-muted">
        <Link href="/" className="underline underline-offset-4 hover:text-vinho">
          Voltar para o site
        </Link>
      </p>
    </div>
  );
}
