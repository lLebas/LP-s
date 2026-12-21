"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { site } from "@/content/site";
import { leadFormSchema, type LeadFormValues } from "@/lib/schemas";
import { mascaraWhatsapp, linkWhatsapp } from "@/lib/format";
import { lerOrigem, rastrearLead, salvarLead } from "@/lib/tracking";
import { EVENTO_PROCEDIMENTO, ID_FORM } from "@/lib/irParaFormulario";

/** Único formulário do site (topo). Dia e horário ficam para /agendamento. */
export function LeadForm({ className = "" }: { className?: string }) {
  const router = useRouter();
  const [erroEnvio, setErroEnvio] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting, isSubmitSuccessful },
  } = useForm<LeadFormValues>({
    resolver: zodResolver(leadFormSchema),
    defaultValues: { nome: "", whatsapp: "", email: "", procedimento: undefined, lgpd: false, site: "" },
  });

  // Procedimento escolhido em algum card ("Quero cuidar disso").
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

  const whatsappReg = register("whatsapp");

  const enviar = async (v: LeadFormValues) => {
    setErroEnvio(null);
    const origem = lerOrigem();
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...v, origem }),
      });
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean };
      if (!res.ok || !json.ok) throw new Error("falha");

      rastrearLead(v.procedimento);
      salvarLead({
        nome: v.nome.trim(),
        whatsapp: v.whatsapp,
        email: v.email.trim(),
        procedimento: v.procedimento,
        origem,
      });
      router.push("/agendamento");
    } catch {
      setErroEnvio(site.form.erroGenerico);
    }
  };

  const f = (nome: string) => `${ID_FORM}-${nome}`;
  const ocupado = isSubmitting || isSubmitSuccessful;

  return (
    <form
      id={ID_FORM}
      onSubmit={handleSubmit(enviar)}
      noValidate
      className={`card relative scroll-mt-20 p-5 shadow-[0_30px_60px_-30px_rgba(74,20,32,0.28)] sm:p-7 ${className}`}
      aria-label={site.form.titulo}
    >
      <h2 className="hidden text-[32px] leading-tight text-tinta lg:block">{site.form.titulo}</h2>
      <p className="campo-apoio lg:mt-1">{site.form.subtitulo}</p>

      <div className="mt-3 grid gap-3 lg:mt-5 lg:gap-4">
        <div>
          <label htmlFor={f("nome")} className="campo-label">
            Nome completo
          </label>
          <input
            id={f("nome")}
            type="text"
            autoComplete="name"
            autoCapitalize="words"
            enterKeyHint="next"
            className="campo"
            placeholder="Seu nome e sobrenome"
            aria-invalid={!!errors.nome}
            aria-describedby={errors.nome ? f("nome-erro") : undefined}
            {...register("nome")}
          />
          {errors.nome && (
            <p id={f("nome-erro")} className="campo-erro">
              {errors.nome.message}
            </p>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:gap-4">
          <div>
            <label htmlFor={f("whatsapp")} className="campo-label">
              WhatsApp
            </label>
            <input
              id={f("whatsapp")}
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              enterKeyHint="next"
              className="campo"
              placeholder="(61) 99999-9999"
              aria-invalid={!!errors.whatsapp}
              aria-describedby={errors.whatsapp ? f("whatsapp-erro") : undefined}
              {...whatsappReg}
              onChange={(e) => {
                e.target.value = mascaraWhatsapp(e.target.value);
                void whatsappReg.onChange(e);
              }}
            />
            {errors.whatsapp && (
              <p id={f("whatsapp-erro")} className="campo-erro">
                {errors.whatsapp.message}
              </p>
            )}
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
              enterKeyHint="next"
              className="campo"
              placeholder="voce@email.com"
              aria-invalid={!!errors.email}
              aria-describedby={errors.email ? f("email-erro") : undefined}
              {...register("email")}
            />
            {errors.email && (
              <p id={f("email-erro")} className="campo-erro">
                {errors.email.message}
              </p>
            )}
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
            required
            aria-invalid={!!errors.procedimento}
            aria-describedby={errors.procedimento ? f("procedimento-erro") : undefined}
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
          {errors.procedimento && (
            <p id={f("procedimento-erro")} className="campo-erro">
              {errors.procedimento.message}
            </p>
          )}
        </div>

        {/* Honeypot: invisível pra pessoas, robôs preenchem */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label htmlFor={f("site")}>Site</label>
          <input id={f("site")} type="text" tabIndex={-1} autoComplete="off" className="bg-transparent" {...register("site")} />
        </div>

        <div>
          <label className="flex cursor-pointer items-start gap-3 text-[14px] leading-snug text-tinta-suave">
            <input
              type="checkbox"
              className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer accent-vinho"
              aria-invalid={!!errors.lgpd}
              {...register("lgpd")}
            />
            <span>{site.form.lgpd}</span>
          </label>
          {errors.lgpd && <p className="campo-erro">{errors.lgpd.message}</p>}
        </div>

        <button type="submit" className="btn-primario min-h-[56px] w-full px-5 text-[16px] sm:text-[17px]" disabled={ocupado}>
          {ocupado ? site.form.enviando : site.form.botao}
          {!ocupado && (
            <span className="seta hidden sm:inline-block" aria-hidden="true">
              →
            </span>
          )}
        </button>

        {erroEnvio && (
          <p role="alert" className="text-center text-[14px] text-vinho">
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

        <p className="flex items-center justify-center gap-2 text-center text-[14px] text-tinta-suave">
          <IconeWhats className="h-4 w-4 shrink-0 text-verde" />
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
