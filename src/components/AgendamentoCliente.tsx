"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useForm, type FieldValues } from "react-hook-form";
import { site } from "@/content/site";
import { ficha, fichaTextos } from "@/content/ficha";
import { leadSalvoSchema, type LeadSalvo } from "@/lib/schemas";
import { rotuloCompleto } from "@/lib/agenda";
import { linkWhatsapp, primeiroNome } from "@/lib/format";
import { lerLead, rastrearAgendamento } from "@/lib/tracking";
import { EscolhaHorario } from "@/components/agendamento/EscolhaHorario";
import { CampoFicha, vazia, type Resposta } from "@/components/agendamento/CampoFicha";

type Etapa = { tipo: "escolha" } | { tipo: "ficha"; secao: number } | { tipo: "horario" } | { tipo: "fim" };

const CHAVE_FIM = "bia:agendado";

export function AgendamentoCliente() {
  const [lead, setLead] = useState<LeadSalvo | null | undefined>(undefined);
  const [etapa, setEtapa] = useState<Etapa>({ tipo: "escolha" });
  const [comFicha, setComFicha] = useState(false);
  const [data, setData] = useState("");
  const [hora, setHora] = useState("");
  const [recarregar, setRecarregar] = useState(0);
  const [erroHorario, setErroHorario] = useState<string | null>(null);
  const [erroEnvio, setErroEnvio] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [resultado, setResultado] = useState<{ data: string; hora: string; convite: boolean; comFicha: boolean } | null>(
    null,
  );
  const topo = useRef<HTMLDivElement>(null);

  const {
    register,
    control,
    trigger,
    getValues,
    watch,
    formState: { errors },
  } = useForm<FieldValues>({ defaultValues: { respostas: {}, consentimentoSaude: false }, shouldFocusError: true });

  useEffect(() => {
    const parsed = leadSalvoSchema.safeParse(lerLead());
    setLead(parsed.success ? parsed.data : null);
    try {
      const fim = sessionStorage.getItem(CHAVE_FIM);
      if (fim) {
        setResultado(JSON.parse(fim));
        setEtapa({ tipo: "fim" });
      }
    } catch {
      /* ignora */
    }
  }, []);

  // a cada etapa, volta pro topo do card
  const irPara = (e: Etapa) => {
    setEtapa(e);
    requestAnimationFrame(() => {
      const reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      topo.current?.scrollIntoView({ behavior: reduzido ? "auto" : "smooth", block: "start" });
    });
  };

  if (lead === undefined) {
    return <div className="card h-48 animate-pulse bg-creme-200" aria-busy="true" />;
  }

  if (lead === null && etapa.tipo !== "fim") {
    return (
      <div className="card p-8 text-center sm:p-12">
        <h1 className="text-[40px] leading-tight text-tinta">Vamos agendar sua avaliação?</h1>
        <p className="mt-3 text-tinta-suave">Não encontramos seus dados nesta sessão. Comece pelo formulário.</p>
        <Link href="/#form-hero" className="btn-primario mt-8">
          Ir para o formulário
          <span className="seta" aria-hidden="true">
            →
          </span>
        </Link>
      </div>
    );
  }

  const respostas = (watch("respostas") ?? {}) as Record<string, Resposta>;
  const errosRespostas = (errors.respostas ?? {}) as Record<string, { message?: string } | undefined>;
  const totalPassos = comFicha ? ficha.length + 1 : 1;
  const passoAtual = etapa.tipo === "ficha" ? etapa.secao + 1 : etapa.tipo === "horario" ? totalPassos : 0;

  const continuarFicha = async (secao: number) => {
    const campos = ficha[secao].perguntas.map((p) => `respostas.${p.id}`);
    const ultima = secao === ficha.length - 1;
    const ok = await trigger(ultima ? [...campos, "consentimentoSaude"] : campos, { shouldFocus: true });
    if (!ok) return;
    irPara(ultima ? { tipo: "horario" } : { tipo: "ficha", secao: secao + 1 });
  };

  const confirmar = async () => {
    if (!lead) return;
    setErroHorario(null);
    setErroEnvio(null);
    if (!data || !hora) {
      setErroHorario(!data ? "Escolha um dia" : "Escolha um horário");
      return;
    }

    let limpas: Record<string, string | string[]> | undefined;
    if (comFicha) {
      const brutas = (getValues("respostas") ?? {}) as Record<string, Resposta>;
      limpas = {};
      for (const p of ficha.flatMap((s) => s.perguntas)) {
        const v = brutas[p.id];
        if (vazia(v)) continue;
        limpas[p.id] = Array.isArray(v) ? v : String(v).trim();
        if (p.tipo === "simnao" && v === "sim" && !vazia(brutas[`${p.id}__detalhe`])) {
          limpas[`${p.id}__detalhe`] = String(brutas[`${p.id}__detalhe`]).trim();
        }
      }
    }

    setEnviando(true);
    try {
      const res = await fetch("/api/agendar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lead,
          data,
          hora,
          ...(comFicha ? { respostas: limpas, consentimentoSaude: getValues("consentimentoSaude") === true } : {}),
        }),
      });
      if (res.status === 409) {
        setErroHorario(fichaTextos.erroOcupado);
        setHora("");
        setRecarregar((n) => n + 1);
        return;
      }
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; eventoId?: string | null; convite?: boolean };
      if (!res.ok || !json.ok) throw new Error("falha");

      rastrearAgendamento({ eventoId: json.eventoId, comFicha });
      const fim = { data, hora, convite: json.convite === true, comFicha };
      setResultado(fim);
      try {
        sessionStorage.setItem(CHAVE_FIM, JSON.stringify(fim));
      } catch {
        /* ignora */
      }
      irPara({ tipo: "fim" });
    } catch {
      setErroEnvio(fichaTextos.erro);
    } finally {
      setEnviando(false);
    }
  };

  // ── Tela final ─────────────────────────────────────────────
  if (etapa.tipo === "fim" && resultado) {
    return (
      <section ref={topo} className="card scroll-mt-24 p-7 text-center sm:p-12" aria-live="polite">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-verde text-creme" aria-hidden="true">
          <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none">
            <path d="M5 12.5 9.5 17 19 7.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <h1 className="mt-5 text-[44px] leading-tight text-tinta sm:text-[56px]">{fichaTextos.fimTitulo}</h1>
        <p className="mx-auto mt-3 max-w-lg text-[18px] leading-relaxed text-tinta-suave">
          {fichaTextos.fimTexto(rotuloCompleto(resultado.data, resultado.hora), resultado.convite)}
        </p>
        {resultado.comFicha && (
          <p className="mx-auto mt-4 inline-flex rounded-full bg-verde-claro px-4 py-1.5 text-[14px] font-semibold text-verde">
            ⭐ {fichaTextos.fimPrioridade}
          </p>
        )}
        <div className="mt-8">
          <Link href="/" className="btn-primario">
            {fichaTextos.voltarSite}
          </Link>
        </div>
      </section>
    );
  }

  if (!lead) return null;

  return (
    <div ref={topo} className="grid scroll-mt-24 gap-6 [&>*]:min-w-0">
      <div>
        <h1 className="text-[34px] leading-[1.1] text-tinta sm:text-[44px]">{fichaTextos.topo(primeiroNome(lead.nome))}</h1>
        {passoAtual > 0 && (
          <div className="mt-5">
            <div className="flex items-center justify-between text-[14px] font-semibold text-tinta-suave">
              <span>
                Etapa {passoAtual} de {totalPassos}
              </span>
              <span>{etapa.tipo === "horario" ? fichaTextos.horarioTitulo : comFicha && etapa.tipo === "ficha" ? ficha[etapa.secao].titulo : ""}</span>
            </div>
            <div
              className="mt-2 h-2 overflow-hidden rounded-full bg-creme-300"
              role="progressbar"
              aria-valuemin={1}
              aria-valuemax={totalPassos}
              aria-valuenow={passoAtual}
            >
              <div
                className="h-full rounded-full bg-vinho transition-[width] duration-500"
                style={{ width: `${(passoAtual / totalPassos) * 100}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* ── Escolha do caminho ── */}
      {etapa.tipo === "escolha" && (
        <div className="grid gap-4 md:grid-cols-2">
          <button
            type="button"
            onClick={() => {
              setComFicha(true);
              irPara({ tipo: "ficha", secao: 0 });
            }}
            className="group relative flex flex-col items-start rounded-card bg-vinho p-7 text-left text-creme shadow-[0_24px_50px_-24px_rgba(74,20,32,0.7)] transition-transform hover:-translate-y-1 sm:p-8"
          >
            <span className="rounded-full bg-rose px-3 py-1 text-[12px] font-bold uppercase tracking-[0.14em] text-vinho-escuro">
              {fichaTextos.caminhoFicha.selo}
            </span>
            <span className="mt-4 font-serif text-[30px] font-semibold leading-tight">{fichaTextos.caminhoFicha.titulo}</span>
            <span className="mt-3 text-[16px] leading-relaxed text-creme/85">{fichaTextos.caminhoFicha.texto}</span>
            <span className="mt-6 inline-flex items-center gap-2 text-[16px] font-semibold text-rose">
              Começar a ficha <span className="transition-transform group-hover:translate-x-1">→</span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setComFicha(false);
              irPara({ tipo: "horario" });
            }}
            className="group flex flex-col items-start rounded-card border-[1.5px] border-vinho/50 bg-transparent p-7 text-left transition-colors hover:border-vinho hover:bg-papel sm:p-8"
          >
            <span className="font-serif text-[30px] font-semibold leading-tight text-tinta">
              {fichaTextos.caminhoDireto.titulo}
            </span>
            <span className="mt-3 text-[16px] leading-relaxed text-tinta-suave">{fichaTextos.caminhoDireto.texto}</span>
            <span className="mt-6 inline-flex items-center gap-2 text-[16px] font-semibold text-vinho">
              Escolher horário <span className="transition-transform group-hover:translate-x-1">→</span>
            </span>
          </button>
        </div>
      )}

      {/* ── Ficha em etapas ── */}
      {etapa.tipo === "ficha" && (
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            void continuarFicha(etapa.secao);
          }}
          className="card p-5 sm:p-8"
        >
          {etapa.secao === 0 && <p className="campo-apoio mb-6">{fichaTextos.intro}</p>}
          <h2 className="text-[32px] leading-tight text-vinho">{ficha[etapa.secao].titulo}</h2>
          <div className="mt-6 grid gap-6">
            {ficha[etapa.secao].perguntas.map((p) => (
              <CampoFicha
                key={p.id}
                p={p}
                register={register}
                control={control}
                valor={respostas[p.id]}
                erro={errosRespostas[p.id]?.message}
              />
            ))}
          </div>

          {etapa.secao === ficha.length - 1 && (
            <div className="mt-8 rounded-xl border border-creme-300 bg-creme p-5">
              <label className="flex cursor-pointer items-start gap-3 text-[14px] leading-snug text-tinta">
                <input
                  type="checkbox"
                  className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer accent-vinho"
                  {...register("consentimentoSaude", {
                    validate: (v) => v === true || "Precisamos do seu consentimento para enviar dados de saúde",
                  })}
                />
                <span>{fichaTextos.consentimento}</span>
              </label>
              {errors.consentimentoSaude && (
                <p className="campo-erro">{String(errors.consentimentoSaude.message ?? "")}</p>
              )}
            </div>
          )}

          <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
            <button
              type="button"
              className="btn-outline"
              onClick={() => irPara(etapa.secao === 0 ? { tipo: "escolha" } : { tipo: "ficha", secao: etapa.secao - 1 })}
            >
              ← {fichaTextos.voltar}
            </button>
            <button type="submit" className="btn-primario">
              {fichaTextos.continuar}
              <span className="seta" aria-hidden="true">
                →
              </span>
            </button>
          </div>
        </form>
      )}

      {/* ── Dia e horário ── */}
      {etapa.tipo === "horario" && (
        <div className="card p-5 sm:p-8">
          <h2 className="text-[32px] leading-tight text-tinta">{fichaTextos.horarioTitulo}</h2>
          <p className="campo-apoio mt-1">{fichaTextos.horarioTexto}</p>
          <div className="mt-6">
            <EscolhaHorario
              data={data}
              hora={hora}
              onData={(d) => {
                setErroHorario(null);
                setData(d);
              }}
              onHora={(h) => {
                setErroHorario(null);
                setHora(h);
              }}
              recarregar={recarregar}
              erro={erroHorario}
            />
          </div>

          {data && hora && (
            <p className="mt-6 rounded-xl bg-verde-claro px-4 py-3 text-[15px] text-verde">
              Sua conversa: <strong className="font-semibold">{rotuloCompleto(data, hora)}</strong> (20 min)
            </p>
          )}

          <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
            <button
              type="button"
              className="btn-outline"
              onClick={() => irPara(comFicha ? { tipo: "ficha", secao: ficha.length - 1 } : { tipo: "escolha" })}
            >
              ← {fichaTextos.voltar}
            </button>
            <button type="button" className="btn-primario min-h-[56px]" disabled={enviando} onClick={() => void confirmar()}>
              {enviando ? fichaTextos.confirmando : fichaTextos.confirmar}
              {!enviando && (
                <span className="seta" aria-hidden="true">
                  →
                </span>
              )}
            </button>
          </div>
          {erroEnvio && (
            <p role="alert" className="mt-4 text-center text-[14px] text-vinho">
              {erroEnvio}{" "}
              <a
                className="font-semibold underline"
                href={linkWhatsapp(site.contato.whatsapp, site.contato.whatsappMensagem)}
                target="_blank"
                rel="noopener noreferrer"
              >
                Chamar no WhatsApp
              </a>
            </p>
          )}
        </div>
      )}
    </div>
  );
}
