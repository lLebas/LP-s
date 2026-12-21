"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { site } from "@/content/site";
import { leadFormSchema, type LeadFormValues } from "@/lib/schemas";
import { partesDoDia, proximosDias } from "@/lib/agenda";
import { mascaraWhatsapp, linkWhatsapp } from "@/lib/format";
import { lerOrigem, rastrearLead, salvarLead } from "@/lib/tracking";

export const EVENTO_PROCEDIMENTO = "bia:procedimento";

type SlotApi = { hora: string; bloco: string };

type Props = {
  /** id único do formulário na página (o form usa como prefixo dos campos) */
  id: string;
  titulo?: string;
  className?: string;
};

export function LeadForm({ id, titulo = site.form.titulo, className = "" }: Props) {
  const router = useRouter();
  const [dias, setDias] = useState<string[]>([]);
  const [slots, setSlots] = useState<SlotApi[] | null>(null);
  const [carregandoSlots, setCarregandoSlots] = useState(false);
  const [erroEnvio, setErroEnvio] = useState<string | null>(null);
  const pedidoAtual = useRef(0);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<LeadFormValues>({
    resolver: zodResolver(leadFormSchema),
    defaultValues: {
      nome: "",
      whatsapp: "",
      email: "",
      procedimento: undefined,
      data: "",
      hora: "",
      lgpd: false,
      site: "",
    },
  });

  const diaSel = watch("data");
  const horaSel = watch("hora");

  // Dias calculados no navegador (evita divergência de horário com o HTML estático).
  useEffect(() => {
    setDias(proximosDias());
  }, []);

  // Procedimento escolhido num card da seção "Procedimentos".
  useEffect(() => {
    const ouvir = (e: Event) => {
      const procedimento = (e as CustomEvent<string>).detail;
      if (site.opcoesProcedimento.some((o) => o.id === procedimento)) {
        setValue("procedimento", procedimento as LeadFormValues["procedimento"], { shouldValidate: true });
      }
    };
    window.addEventListener(EVENTO_PROCEDIMENTO, ouvir);
    return () => window.removeEventListener(EVENTO_PROCEDIMENTO, ouvir);
  }, [setValue]);

  const carregarSlots = useCallback(async (data: string) => {
    const pedido = ++pedidoAtual.current;
    setCarregandoSlots(true);
    setSlots(null);
    try {
      const res = await fetch(`/api/horarios?data=${encodeURIComponent(data)}`, { cache: "no-store" });
      const json = (await res.json()) as { slots: SlotApi[] };
      if (pedido === pedidoAtual.current) setSlots(json.slots ?? []);
    } catch {
      if (pedido === pedidoAtual.current) setSlots([]);
    } finally {
      if (pedido === pedidoAtual.current) setCarregandoSlots(false);
    }
  }, []);

  const escolherDia = (data: string) => {
    setValue("data", data, { shouldValidate: true });
    setValue("hora", "");
    void carregarSlots(data);
  };

  const escolherHora = (hora: string) => {
    setValue("hora", hora, { shouldValidate: true });
    clearErrors("hora");
  };

  const blocos = useMemo(() => {
    const mapa = new Map<string, SlotApi[]>();
    for (const s of slots ?? []) {
      mapa.set(s.bloco, [...(mapa.get(s.bloco) ?? []), s]);
    }
    return Array.from(mapa.entries());
  }, [slots]);

  const whatsappReg = register("whatsapp");

  const enviar = async (valores: LeadFormValues) => {
    setErroEnvio(null);
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...valores, origem: lerOrigem() }),
      });

      if (res.status === 409) {
        setError("hora", { message: site.form.erroHorarioOcupado });
        setValue("hora", "");
        await carregarSlots(valores.data);
        return;
      }

      const json = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        eventoId?: string | null;
        meet?: string | null;
      };
      if (!res.ok || !json.ok) throw new Error("falha");

      rastrearLead({ eventoId: json.eventoId, procedimento: valores.procedimento });
      salvarLead({
        nome: valores.nome.trim(),
        whatsapp: valores.whatsapp,
        email: valores.email.trim(),
        procedimento: valores.procedimento,
        data: valores.data,
        hora: valores.hora,
        eventoId: json.eventoId ?? null,
        meet: json.meet ?? null,
      });
      router.push("/agendamento");
    } catch {
      setErroEnvio(site.form.erroGenerico);
    }
  };

  const f = (nome: string) => `${id}-${nome}`;

  return (
    <form
      id={id}
      onSubmit={handleSubmit(enviar)}
      noValidate
      className={`card relative p-5 shadow-[0_30px_60px_-30px_rgba(74,20,32,0.25)] sm:p-7 ${className}`}
      aria-labelledby={f("titulo")}
    >
      <h2 id={f("titulo")} className="text-[28px] leading-tight sm:text-3xl">
        {titulo}
      </h2>
      <p className="mt-1 text-sm text-tinta-suave">{site.form.subtitulo}</p>
      {site.avaliacao.mostrarValor && (
        <p className="mt-3 inline-flex rounded-full bg-verde-claro px-3 py-1 text-[13px] font-semibold text-verde">
          {site.avaliacao.valor} · {site.avaliacao.detalhe}
        </p>
      )}

      <div className="mt-5 grid gap-4">
        <div>
          <label htmlFor={f("nome")} className="campo-label">
            Nome completo
          </label>
          <input
            id={f("nome")}
            type="text"
            autoComplete="name"
            className="campo"
            placeholder="Seu nome e sobrenome"
            aria-invalid={!!errors.nome}
            {...register("nome")}
          />
          {errors.nome && <p className="campo-erro">{errors.nome.message}</p>}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={f("whatsapp")} className="campo-label">
              WhatsApp
            </label>
            <input
              id={f("whatsapp")}
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              className="campo"
              placeholder="(61) 99999-9999"
              aria-invalid={!!errors.whatsapp}
              {...whatsappReg}
              onChange={(e) => {
                e.target.value = mascaraWhatsapp(e.target.value);
                void whatsappReg.onChange(e);
              }}
            />
            {errors.whatsapp && <p className="campo-erro">{errors.whatsapp.message}</p>}
          </div>
          <div>
            <label htmlFor={f("email")} className="campo-label">
              E-mail
            </label>
            <input
              id={f("email")}
              type="email"
              autoComplete="email"
              inputMode="email"
              className="campo"
              placeholder="voce@email.com"
              aria-invalid={!!errors.email}
              {...register("email")}
            />
            {errors.email && <p className="campo-erro">{errors.email.message}</p>}
          </div>
        </div>

        <div>
          <label htmlFor={f("procedimento")} className="campo-label">
            O que você quer cuidar?
          </label>
          <select
            id={f("procedimento")}
            className="campo campo-select"
            defaultValue=""
            aria-invalid={!!errors.procedimento}
            {...register("procedimento")}
          >
            <option value="" disabled>
              Escolha uma opção
            </option>
            {site.opcoesProcedimento.map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </select>
          {errors.procedimento && <p className="campo-erro">{errors.procedimento.message}</p>}
        </div>

        {/* DIA */}
        <fieldset>
          <legend className="campo-label">Dia</legend>
          <input type="hidden" {...register("data")} />
          <div
            className="sem-barra -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:-mx-7 sm:px-7"
            role="radiogroup"
            aria-label="Escolha o dia"
          >
            {dias.length === 0 &&
              Array.from({ length: 5 }).map((_, i) => (
                <span key={i} className="h-[60px] w-[66px] shrink-0 animate-pulse rounded-xl bg-creme-200" />
              ))}
            {dias.map((d) => {
              const p = partesDoDia(d);
              const ativo = d === diaSel;
              return (
                <button
                  key={d}
                  type="button"
                  role="radio"
                  aria-checked={ativo}
                  onClick={() => escolherDia(d)}
                  className={`flex w-[66px] shrink-0 flex-col items-center rounded-xl border px-2 py-2 text-center transition-colors ${
                    ativo
                      ? "border-vinho bg-vinho text-creme"
                      : "border-creme-300 bg-white text-tinta hover:border-vinho/50"
                  }`}
                >
                  <span className="text-[13px] font-semibold">{p.semana}</span>
                  <span className={`text-[12px] ${ativo ? "text-creme/80" : "text-tinta-muted"}`}>{p.data}</span>
                </button>
              );
            })}
          </div>
          {errors.data && <p className="campo-erro">{errors.data.message}</p>}
        </fieldset>

        {/* HORÁRIO */}
        <fieldset aria-live="polite">
          <legend className="campo-label">Horário</legend>
          <input type="hidden" {...register("hora")} />
          {!diaSel && <p className="text-[13px] text-tinta-muted">Escolha um dia pra ver os horários.</p>}
          {diaSel && carregandoSlots && (
            <div className="grid grid-cols-4 gap-2">
              {Array.from({ length: 8 }).map((_, i) => (
                <span key={i} className="h-10 animate-pulse rounded-lg bg-creme-200" />
              ))}
            </div>
          )}
          {diaSel && !carregandoSlots && slots && slots.length === 0 && (
            <p className="text-[13px] text-tinta-suave">{site.form.semHorarios}</p>
          )}
          {diaSel && !carregandoSlots && blocos.length > 0 && (
            <div className="grid gap-3" role="radiogroup" aria-label="Escolha o horário">
              {blocos.map(([bloco, lista]) => (
                <div key={bloco}>
                  <p className="mb-1.5 text-[12px] font-semibold uppercase tracking-wider text-tinta-muted">
                    {bloco}
                  </p>
                  <div className="grid grid-cols-4 gap-2">
                    {lista.map((s) => {
                      const ativo = s.hora === horaSel;
                      return (
                        <button
                          key={s.hora}
                          type="button"
                          role="radio"
                          aria-checked={ativo}
                          onClick={() => escolherHora(s.hora)}
                          className={`rounded-lg border py-2 text-[14px] font-semibold tabular-nums transition-colors ${
                            ativo
                              ? "border-vinho bg-vinho text-creme"
                              : "border-creme-300 bg-white text-tinta hover:border-vinho/50"
                          }`}
                        >
                          {s.hora}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
          {errors.hora && <p className="campo-erro">{errors.hora.message}</p>}
        </fieldset>

        {/* Honeypot: invisível pra pessoas, robôs preenchem */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label htmlFor={f("site")}>Site</label>
          <input id={f("site")} type="text" tabIndex={-1} autoComplete="off" {...register("site")} />
        </div>

        <div>
          <label className="flex cursor-pointer items-start gap-3 text-[13px] leading-snug text-tinta-suave">
            <input
              type="checkbox"
              className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-vinho"
              aria-invalid={!!errors.lgpd}
              {...register("lgpd")}
            />
            <span>{site.form.lgpd}</span>
          </label>
          {errors.lgpd && <p className="campo-erro">{errors.lgpd.message}</p>}
        </div>

        <button type="submit" className="btn-primario w-full py-4 text-base" disabled={isSubmitting}>
          {isSubmitting ? site.form.enviando : site.form.botao}
        </button>

        {erroEnvio && (
          <p role="alert" className="text-center text-[13px] text-vinho">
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

        <p className="flex items-center justify-center gap-2 text-center text-[13px] text-tinta-muted">
          <IconeWhats className="h-4 w-4 text-verde" />
          {site.form.rodape}
        </p>
      </div>
    </form>
  );
}

export function IconeWhats({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.87 9.87 0 0 0 4.74 1.21h.01c5.46 0 9.9-4.45 9.9-9.91A9.86 9.86 0 0 0 12.04 2Zm0 18.15h-.01a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.18 8.18 0 0 1-1.26-4.38c0-4.54 3.7-8.23 8.25-8.23a8.2 8.2 0 0 1 8.23 8.24c0 4.54-3.7 8.23-8.23 8.23Zm4.52-6.16c-.25-.12-1.46-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.24-.64.8-.78.97-.15.16-.29.18-.54.06-.25-.12-1.04-.38-1.99-1.23-.73-.66-1.23-1.47-1.38-1.72-.14-.24-.01-.38.11-.5.11-.11.25-.29.37-.43.13-.15.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.42h-.48c-.17 0-.43.06-.66.31-.22.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.46-.6 1.67-1.18.2-.58.2-1.07.14-1.18-.06-.1-.22-.16-.47-.28Z" />
    </svg>
  );
}
