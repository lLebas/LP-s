import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/content/site";
import { AgendamentoCliente } from "@/components/AgendamentoCliente";

export const metadata: Metadata = {
  title: `Pedido recebido | ${site.profissional.nome}`,
  robots: { index: false, follow: false, nocache: true },
  alternates: { canonical: "/agendamento" },
};

export default function AgendamentoPage() {
  return (
    <>
      <header className="border-b border-creme-300 bg-creme">
        <div className="container-site flex h-16 items-center lg:h-20">
          <Link href="/" className="font-serif text-[22px] font-semibold text-vinho lg:text-[26px]">
            {site.profissional.nome}
          </Link>
        </div>
      </header>
      <main className="container-site max-w-[760px] py-10 sm:py-16">
        <AgendamentoCliente />
      </main>
      <footer className="border-t border-creme-300 py-8 text-center text-[13px] text-tinta-muted">
        {site.profissional.nome} · {site.profissional.titulo} · {site.profissional.registro}
      </footer>
    </>
  );
}
