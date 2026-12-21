"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { fichaTextos } from "@/content/ficha";
import { partesDoDia, proximosDias } from "@/lib/agenda";

type SlotApi = { hora: string; bloco: string };

/** Chips grandes de dia + grid de horários (Manhã / Tarde). Só mostra os livres. */
export function EscolhaHorario({
  data,
  hora,
  onData,
  onHora,
  recarregar,
  erro,
}: {
  data: string;
  hora: string;
  onData: (d: string) => void;
  onHora: (h: string) => void;
  /** muda de valor pra forçar recarregar os horários (ex.: depois de um 409) */
  recarregar: number;
  erro?: string | null;
}) {
  const [dias, setDias] = useState<string[]>([]);
  const [slots, setSlots] = useState<SlotApi[] | null>(null);
  const [carregando, setCarregando] = useState(false);
  const pedido = useRef(0);

  useEffect(() => {
    setDias(proximosDias());
  }, []);

  const carregar = useCallback(async (d: string) => {
    const n = ++pedido.current;
    setCarregando(true);
    setSlots(null);
    try {
      const res = await fetch(`/api/horarios?data=${encodeURIComponent(d)}`, { cache: "no-store" });
      const json = (await res.json()) as { slots: SlotApi[] };
      if (n === pedido.current) setSlots(json.slots ?? []);
    } catch {
      if (n === pedido.current) setSlots([]);
    } finally {
      if (n === pedido.current) setCarregando(false);
    }
  }, []);

  useEffect(() => {
    if (data) void carregar(data);
  }, [data, recarregar, carregar]);

  const blocos = useMemo(() => {
    const mapa = new Map<string, SlotApi[]>();
    for (const s of slots ?? []) mapa.set(s.bloco, [...(mapa.get(s.bloco) ?? []), s]);
    return Array.from(mapa.entries());
  }, [slots]);

  return (
    <div>
      <fieldset className="min-w-0">
        <legend className="campo-label">Dia</legend>
        <div className="sem-barra -mx-5 flex gap-2.5 overflow-x-auto px-5 pb-2 sm:-mx-8 sm:px-8" role="radiogroup" aria-label="Escolha o dia">
          {dias.length === 0 &&
            Array.from({ length: 5 }).map((_, i) => (
              <span key={i} className="h-[76px] w-[84px] shrink-0 animate-pulse rounded-2xl bg-creme-200" />
            ))}
          {dias.map((d) => {
            const p = partesDoDia(d);
            const ativo = d === data;
            return (
              <button
                key={d}
                type="button"
                role="radio"
                aria-checked={ativo}
                onClick={() => {
                  onHora("");
                  onData(d);
                }}
                className={`flex h-[76px] w-[84px] shrink-0 flex-col items-center justify-center rounded-2xl border-[1.5px] transition-colors ${
                  ativo ? "border-vinho bg-vinho text-creme" : "border-creme-300 bg-papel text-tinta hover:border-vinho/60"
                }`}
              >
                <span className="text-[16px] font-semibold">{p.semana}</span>
                <span className={`text-[15px] ${ativo ? "text-creme/90" : "text-tinta-suave"}`}>{p.data}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset className="mt-6 min-w-0" aria-live="polite">
        <legend className="campo-label">Horário</legend>
        {!data && <p className="campo-apoio">{fichaTextos.escolhaDia}</p>}
        {data && carregando && (
          <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <span key={i} className="h-12 animate-pulse rounded-xl bg-creme-200" />
            ))}
          </div>
        )}
        {data && !carregando && slots?.length === 0 && <p className="campo-apoio">{fichaTextos.semHorarios}</p>}
        {data && !carregando && blocos.length > 0 && (
          <div className="grid gap-5" role="radiogroup" aria-label="Escolha o horário">
            {blocos.map(([bloco, lista]) => (
              <div key={bloco}>
                <p className="mb-2 text-[13px] font-semibold uppercase tracking-[0.14em] text-tinta-suave">{bloco}</p>
                <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
                  {lista.map((s) => {
                    const ativo = s.hora === hora;
                    return (
                      <button
                        key={s.hora}
                        type="button"
                        role="radio"
                        aria-checked={ativo}
                        onClick={() => onHora(s.hora)}
                        className={`h-12 rounded-xl border-[1.5px] text-[16px] font-semibold tabular-nums transition-colors ${
                          ativo ? "border-vinho bg-vinho text-creme" : "border-creme-300 bg-papel text-tinta hover:border-vinho/60"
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
        {erro && (
          <p role="alert" className="campo-erro mt-3">
            {erro}
          </p>
        )}
      </fieldset>
    </div>
  );
}
