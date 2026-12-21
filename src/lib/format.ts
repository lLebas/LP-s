import { site, type ProcedimentoId } from "@/content/site";

export function mascaraWhatsapp(valor: string): string {
  const d = valor.replace(/\D/g, "").slice(0, 11);
  if (d.length === 0) return "";
  if (d.length <= 2) return `(${d}`;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

/** Número com DDI 55 para links wa.me. */
export function whatsappComDDI(valor: string): string {
  const d = valor.replace(/\D/g, "");
  return d.length <= 11 ? `55${d}` : d;
}

export function linkWhatsapp(numero: string, mensagem?: string): string {
  const base = `https://wa.me/${whatsappComDDI(numero)}`;
  return mensagem ? `${base}?text=${encodeURIComponent(mensagem)}` : base;
}

export function nomeProcedimento(id: string): string {
  return site.opcoesProcedimento.find((p) => p.id === (id as ProcedimentoId))?.label ?? id;
}

export function primeiroNome(nome: string): string {
  return nome.trim().split(/\s+/)[0] ?? "";
}

export function slug(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

/** "instagram / cpc / campanha-x · fbclid" ou "direto". */
export function descreverOrigem(origem?: Record<string, string>): string {
  if (!origem) return "direto";
  const utm = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"]
    .map((k) => origem[k])
    .filter(Boolean)
    .join(" / ");
  const ids = ["fbclid", "gclid"].filter((k) => origem[k]);
  const partes = [utm, ids.join(", ")].filter(Boolean);
  return partes.length ? partes.join(" · ") : "direto";
}
