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

/** Campos preenchidos pela paciente (cliente e servidor). */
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
  data: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Escolha um dia"),
  hora: z.string().regex(/^\d{2}:\d{2}$/, "Escolha um horário"),
  lgpd: z.boolean().refine((v) => v === true, "Precisamos da sua autorização para entrar em contato"),
  site: z.string().optional(), // honeypot
});

export type LeadFormValues = z.infer<typeof leadFormSchema>;

export const origemSchema = z.record(z.string().max(300)).optional();

/** O que chega em POST /api/lead. */
export const leadApiSchema = leadFormSchema.extend({
  origem: origemSchema,
});

export type LeadApi = z.infer<typeof leadApiSchema>;

/** Lead salvo no sessionStorage e reenviado com a ficha. */
export const leadSalvoSchema = z.object({
  nome: z.string().trim().min(2).max(120),
  whatsapp,
  email: z.string().trim().email().max(160),
  procedimento: z.enum(PROCEDIMENTO_IDS),
  data: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  hora: z.string().regex(/^\d{2}:\d{2}$/),
  eventoId: z.string().max(200).nullable().optional(),
  meet: z.string().max(300).nullable().optional(),
});

export type LeadSalvo = z.infer<typeof leadSalvoSchema>;

const resposta = z.union([z.string().max(3000), z.array(z.string().max(200)).max(30)]);

export const fichaApiSchema = z.object({
  lead: leadSalvoSchema,
  respostas: z.record(resposta),
  consentimentoSaude: z.literal(true, {
    errorMap: () => ({ message: "Consentimento obrigatório" }),
  }),
});

export type FichaApi = z.infer<typeof fichaApiSchema>;
