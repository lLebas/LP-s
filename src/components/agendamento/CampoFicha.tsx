"use client";

import { Controller, type Control, type FieldValues, type UseFormRegister } from "react-hook-form";
import type { Pergunta } from "@/content/ficha";
import { hojeNaClinica } from "@/lib/agenda";

export type Resposta = string | string[] | undefined;

export const vazia = (v: Resposta) =>
  v === undefined || v === null || (Array.isArray(v) ? v.length === 0 : String(v).trim() === "");

const MSG_OBRIGATORIA = "Responda esta pergunta";

export function regrasDe(p: Pergunta) {
  return { validate: (v: Resposta) => !p.obrigatoria || !vazia(v) || MSG_OBRIGATORIA };
}

/** Um campo da ficha, conforme o tipo definido em src/content/ficha.ts. */
export function CampoFicha({
  p,
  register,
  control,
  valor,
  erro,
}: {
  p: Pergunta;
  register: UseFormRegister<FieldValues>;
  control: Control<FieldValues>;
  valor: Resposta;
  erro?: string;
}) {
  const nome = `respostas.${p.id}`;
  const id = `ficha-${p.id}`;
  const regras = regrasDe(p);
  const usaLabelFor = ["texto", "textarea", "data", "numero"].includes(p.tipo);

  const rotulo = (
    <>
      {p.label}
      {p.obrigatoria && <span className="text-terracota"> *</span>}
    </>
  );

  let campo: React.ReactNode = null;
  switch (p.tipo) {
    case "texto":
      campo = <input id={id} type="text" className="campo" placeholder={p.placeholder} {...register(nome, regras)} />;
      break;
    case "textarea":
      campo = <textarea id={id} rows={3} className="campo resize-y" placeholder={p.placeholder} {...register(nome, regras)} />;
      break;
    case "data":
      campo = <input id={id} type="date" className="campo" min="1920-01-01" max={hojeNaClinica()} {...register(nome, regras)} />;
      break;
    case "numero":
      campo = (
        <div className="relative">
          <input
            id={id}
            type="number"
            inputMode="decimal"
            min={0}
            step="any"
            className="campo pr-12"
            placeholder={p.placeholder}
            {...register(nome, regras)}
          />
          {p.unidade && (
            <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[15px] text-tinta-suave">
              {p.unidade}
            </span>
          )}
        </div>
      );
      break;
    case "simnao":
      campo = (
        <div>
          <div className="flex gap-2.5" role="radiogroup" aria-labelledby={`${id}-label`}>
            {[
              { v: "sim", l: "Sim" },
              { v: "nao", l: "Não" },
            ].map((o) => (
              <label key={o.v} className="chip min-w-[88px]">
                <input type="radio" value={o.v} className="sr-only" {...register(nome, regras)} />
                {o.l}
              </label>
            ))}
          </div>
          {valor === "sim" && p.detalhe && (
            <div className="mt-3">
              <label htmlFor={`${id}-detalhe`} className="sr-only">
                {p.detalhe}
              </label>
              <input
                id={`${id}-detalhe`}
                type="text"
                className="campo"
                placeholder={p.detalhe}
                {...register(`respostas.${p.id}__detalhe`)}
              />
            </div>
          )}
        </div>
      );
      break;
    case "opcoes":
      campo = (
        <div className="flex flex-wrap gap-2.5" role="radiogroup" aria-labelledby={`${id}-label`}>
          {(p.opcoes ?? []).map((o) => (
            <label key={o} className="chip">
              <input type="radio" value={o} className="sr-only" {...register(nome, regras)} />
              {o}
            </label>
          ))}
        </div>
      );
      break;
    case "multipla":
      campo = (
        <Controller
          control={control}
          name={nome}
          defaultValue={[]}
          rules={regras}
          render={({ field }) => {
            const atual: string[] = Array.isArray(field.value) ? field.value : [];
            const alternar = (o: string) => {
              if (o === p.exclusiva) return field.onChange(atual.includes(o) ? [] : [o]);
              const sem = atual.filter((x) => x !== p.exclusiva);
              field.onChange(sem.includes(o) ? sem.filter((x) => x !== o) : [...sem, o]);
            };
            return (
              <div className="flex flex-wrap gap-2.5" role="group" aria-labelledby={`${id}-label`}>
                {(p.opcoes ?? []).map((o) => (
                  <label key={o} className="chip">
                    <input
                      type="checkbox"
                      className="sr-only"
                      checked={atual.includes(o)}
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
      break;
  }

  return (
    <div>
      {usaLabelFor ? (
        <label htmlFor={id} className="campo-label">
          {rotulo}
        </label>
      ) : (
        <p id={`${id}-label`} className="campo-label">
          {rotulo}
        </p>
      )}
      {campo}
      {erro && <p className="campo-erro">{erro}</p>}
    </div>
  );
}
