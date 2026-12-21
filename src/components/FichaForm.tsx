"use client";

import { useState } from "react";
import { Controller, useForm, type FieldValues } from "react-hook-form";
import { ficha, fichaTextos, type Pergunta } from "@/content/ficha";
import { hojeNaClinica } from "@/lib/agenda";
import type { LeadSalvo } from "@/lib/schemas";

type Resposta = string | string[] | undefined;

const vazia = (v: Resposta) => v === undefined || v === null || (Array.isArray(v) ? v.length === 0 : String(v).trim() === "");

const MSG_OBRIGATORIA = "Responda esta pergunta";

export function FichaForm({ lead, aoEnviar }: { lead: LeadSalvo; aoEnviar: () => void }) {
  const [erro, setErro] = useState<string | null>(null);
  const {
    register,
    control,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FieldValues>({
    defaultValues: { respostas: {}, consentimentoSaude: false },
    shouldFocusError: true,
  });

  const respostas = (watch("respostas") ?? {}) as Record<string, Resposta>;
  const errosRespostas = (errors.respostas ?? {}) as Record<string, { message?: string } | undefined>;

  const enviar = async (valores: FieldValues) => {
    setErro(null);
    const brutas = (valores.respostas ?? {}) as Record<string, Resposta>;
    const limpas: Record<string, string | string[]> = {};

    for (const p of ficha.flatMap((s) => s.perguntas)) {
      const v = brutas[p.id];
      if (vazia(v)) continue;
      limpas[p.id] = Array.isArray(v) ? v : String(v).trim();
      if (p.tipo === "simnao" && v === "sim") {
        const det = brutas[`${p.id}__detalhe`];
        if (!vazia(det)) limpas[`${p.id}__detalhe`] = String(det).trim();
      }
    }

    try {
      const res = await fetch("/api/ficha", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lead, respostas: limpas, consentimentoSaude: valores.consentimentoSaude === true }),
      });
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean };
      if (!res.ok || !json.ok) throw new Error("falha");
      aoEnviar();
    } catch {
      setErro(fichaTextos.erro);
    }
  };

  const campo = (p: Pergunta) => {
    const nome = `respostas.${p.id}`;
    const idCampo = `ficha-${p.id}`;
    const regras = {
      validate: (v: Resposta) => !p.obrigatoria || !vazia(v) || MSG_OBRIGATORIA,
    };

    switch (p.tipo) {
      case "texto":
        return <input id={idCampo} type="text" className="campo" placeholder={p.placeholder} {...register(nome, regras)} />;
      case "textarea":
        return (
          <textarea
            id={idCampo}
            rows={3}
            className="campo resize-y"
            placeholder={p.placeholder}
            {...register(nome, regras)}
          />
        );
      case "data":
        return (
          <input
            id={idCampo}
            type="date"
            className="campo"
            min="1920-01-01"
            max={hojeNaClinica()}
            {...register(nome, regras)}
          />
        );
      case "numero":
        return (
          <div className="relative">
            <input
              id={idCampo}
              type="number"
              inputMode="decimal"
              min={0}
              step="any"
              className="campo pr-12"
              placeholder={p.placeholder}
              {...register(nome, regras)}
            />
            {p.unidade && (
              <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[14px] text-tinta-muted">
                {p.unidade}
              </span>
            )}
          </div>
        );
      case "simnao":
        return (
          <div>
            <div className="flex gap-2" role="radiogroup" aria-labelledby={`${idCampo}-label`}>
              {[
                { v: "sim", l: "Sim" },
                { v: "nao", l: "Não" },
              ].map((o) => (
                <label
                  key={o.v}
                  className="flex cursor-pointer items-center gap-2 rounded-full border border-creme-300 bg-white px-5 py-2.5 text-[15px] has-[:checked]:border-vinho has-[:checked]:bg-vinho has-[:checked]:text-creme has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-vinho"
                >
                  <input type="radio" value={o.v} className="sr-only" {...register(nome, regras)} />
                  {o.l}
                </label>
              ))}
            </div>
            {respostas[p.id] === "sim" && p.detalhe && (
              <div className="mt-3">
                <label htmlFor={`${idCampo}-detalhe`} className="sr-only">
                  {p.detalhe}
                </label>
                <input
                  id={`${idCampo}-detalhe`}
                  type="text"
                  className="campo"
                  placeholder={p.detalhe}
                  {...register(`respostas.${p.id}__detalhe`)}
                />
              </div>
            )}
          </div>
        );
      case "opcoes":
        return (
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-labelledby={`${idCampo}-label`}>
            {(p.opcoes ?? []).map((o) => (
              <label
                key={o}
                className="flex cursor-pointer items-center rounded-full border border-creme-300 bg-white px-4 py-2 text-[14px] has-[:checked]:border-vinho has-[:checked]:bg-vinho has-[:checked]:text-creme has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-vinho"
              >
                <input type="radio" value={o} className="sr-only" {...register(nome, regras)} />
                {o}
              </label>
            ))}
          </div>
        );
      case "multipla":
        return (
          <Controller
            control={control}
            name={nome}
            defaultValue={[]}
            rules={regras}
            render={({ field }) => {
              const valor: string[] = Array.isArray(field.value) ? field.value : [];
              const alternar = (o: string) => {
                if (o === p.exclusiva) {
                  field.onChange(valor.includes(o) ? [] : [o]);
                  return;
                }
                const semExclusiva = valor.filter((x) => x !== p.exclusiva);
                field.onChange(semExclusiva.includes(o) ? semExclusiva.filter((x) => x !== o) : [...semExclusiva, o]);
              };
              return (
                <div className="flex flex-wrap gap-2" role="group" aria-labelledby={`${idCampo}-label`}>
                  {(p.opcoes ?? []).map((o) => (
                    <label
                      key={o}
                      className="flex cursor-pointer items-center gap-2 rounded-full border border-creme-300 bg-white px-4 py-2 text-[14px] has-[:checked]:border-vinho has-[:checked]:bg-vinho has-[:checked]:text-creme has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-vinho"
                    >
                      <input
                        type="checkbox"
                        className="sr-only"
                        checked={valor.includes(o)}
                        onChange={() => alternar(o)}
                        onBlur={field.onBlur}
                      />
                      {o}
                    </label>
                  ))}
                </div>
              );
            }}
          />
        );
    }
  };

  return (
    <form onSubmit={handleSubmit(enviar)} noValidate className="card p-6 sm:p-10">
      <h2 className="text-4xl leading-tight">{fichaTextos.titulo}</h2>
      <p className="mt-2 text-tinta-suave">{fichaTextos.intro}</p>

      {ficha.map((secao) => (
        <fieldset key={secao.id} className="mt-10">
          <legend className="w-full border-b border-creme-300 pb-2 font-serif text-[28px] text-vinho">
            {secao.titulo}
          </legend>
          <div className="mt-6 grid gap-6">
            {secao.perguntas.map((p) => {
              const usaLabelFor = ["texto", "textarea", "data", "numero"].includes(p.tipo);
              const erroCampo = errosRespostas[p.id]?.message;
              return (
                <div key={p.id}>
                  {usaLabelFor ? (
                    <label htmlFor={`ficha-${p.id}`} className="campo-label">
                      {p.label}
                      {p.obrigatoria && <span className="text-terracota"> *</span>}
                    </label>
                  ) : (
                    <p id={`ficha-${p.id}-label`} className="campo-label">
                      {p.label}
                      {p.obrigatoria && <span className="text-terracota"> *</span>}
                    </p>
                  )}
                  {campo(p)}
                  {erroCampo && <p className="campo-erro">{erroCampo}</p>}
                </div>
              );
            })}
          </div>
        </fieldset>
      ))}

      <div className="mt-10 rounded-xl border border-creme-300 bg-creme p-5">
        <label className="flex cursor-pointer items-start gap-3 text-[14px] leading-snug text-tinta-suave">
          <input
            type="checkbox"
            className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-vinho"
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

      <button type="submit" className="btn-primario mt-6 w-full py-4 text-base" disabled={isSubmitting}>
        {isSubmitting ? fichaTextos.enviando : fichaTextos.botao}
      </button>
      {erro && (
        <p role="alert" className="mt-3 text-center text-[14px] text-vinho">
          {erro}
        </p>
      )}
    </form>
  );
}
