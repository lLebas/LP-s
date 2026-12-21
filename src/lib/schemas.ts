import { z } from "zod";
import type { ProcedimentoId } from "@/content/site";

export const PROCEDIMENTO_IDS = [
  "rejuvenescimento",
  "colageno",
  "hidratacao",
  "limpeza",
  "regenera360",
  "nao-sei",
] as const satisfies readonly ProcedimentoId[];

export const apenasDigitos = (v: string) => v.replace(/\D/g, "");

const whatsapp = z
  .string()
  .trim()
  .refine((v) => {
    const d = apenasDigitos(v);
    return d.length === 10 || d.length === 11;
  }, "Informe o WhatsApp com DDD");

const origem = z.record(z.string().max(300)).optional();

/** Formulário do topo (único formulário do site). */
export const leadFormSchema = z.object({
  nome: z
    .string()
    .trim()
    .min(3, "Informe seu nome completo")
    .max(120, "Nome muito longo")
    .refine((v) => v.split(/\s+/).filter(Boolean).length >= 2, "Informe nome e sobrenome"),
  whatsapp,
  email: z.string().trim().email("E-mail inválido").max(160),
  procedimento: z.enum(PROCEDIMENTO_IDS, { errorMap: () => ({ message: "Escolha uma opção" }) }),
  lgpd: z.boolean().refine((v) => v === true, "Precisamos da sua autorização para entrar em contato"),
  site: z.string().optional(), // honeypot
});

export type LeadFormValues = z.infer<typeof leadFormSchema>;

/** O que chega em POST /api/lead. */
export const leadApiSchema = leadFormSchema.extend({ origem });

/** Lead salvo no sessionStorage e reenviado em /api/agendar. */
export const leadSalvoSchema = z.object({
  nome: z.string().trim().min(2).max(120),
  whatsapp,
  email: z.string().trim().email().max(160),
  procedimento: z.enum(PROCEDIMENTO_IDS),
  origem,
});

export type LeadSalvo = z.infer<typeof leadSalvoSchema>;

const resposta = z.union([z.string().max(3000), z.array(z.string().max(200)).max(30)]);

/** POST /api/agendar: horário escolhido + ficha opcional. */
export const agendarApiSchema = z
  .object({
    lead: leadSalvoSchema,
    data: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Escolha um dia"),
    hora: z.string().regex(/^\d{2}:\d{2}$/, "Escolha um horário"),
    respostas: z.record(resposta).optional(),
    consentimentoSaude: z.boolean().optional(),
  })
  .refine((v) => !v.respostas || v.consentimentoSaude === true, {
    message: "Consentimento de saúde obrigatório para enviar a ficha",
    path: ["consentimentoSaude"],
  });

export type AgendarApi = z.infer<typeof agendarApiSchema>;
