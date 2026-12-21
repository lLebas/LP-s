"use client";

import { useEffect, useState } from "react";
import { site } from "@/content/site";
import { useIrParaFormulario } from "@/lib/irParaFormulario";

export function Header() {
  const [rolou, setRolou] = useState(false);
  const [aberto, setAberto] = useState(false);
  const ir = useIrParaFormulario();

  useEffect(() => {
    const aoRolar = () => setRolou(window.scrollY > 12);
    aoRolar();
    window.addEventListener("scroll", aoRolar, { passive: true });
    return () => window.removeEventListener("scroll", aoRolar);
  }, []);

  useEffect(() => {
    if (!aberto) return;
    const fechar = (e: KeyboardEvent) => e.key === "Escape" && setAberto(false);
    window.addEventListener("keydown", fechar);
    return () => window.removeEventListener("keydown", fechar);
  }, [aberto]);

  const solido = rolou || aberto;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow] duration-300 ${
        solido ? "bg-creme/85 shadow-[0_1px_0_#E9D9C8] backdrop-blur-md" : "bg-transparent"
      }`}
    >
      <div className="container-site flex h-16 items-center justify-between gap-4 lg:h-20">
        <a href="#inicio" className="font-serif text-[24px] font-semibold leading-none text-vinho lg:text-[28px]">
          {site.profissional.nome}
        </a>

        <nav aria-label="Principal" className="hidden items-center gap-8 lg:flex">
          {site.nav.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-[15px] font-medium text-tinta-suave transition-colors hover:text-vinho"
            >
              {item.label}
            </a>
          ))}
          <button type="button" onClick={() => ir()} className="btn-primario min-h-[44px] px-6 py-2.5 text-[15px]">
            {site.ctas.header}
            <span className="seta" aria-hidden="true">
              →
            </span>
          </button>
        </nav>

        <button
          type="button"
          className="-mr-2 flex h-11 w-11 items-center justify-center rounded-full text-vinho lg:hidden"
          aria-expanded={aberto}
          aria-controls="menu-mobile"
          aria-label={aberto ? "Fechar menu" : "Abrir menu"}
          onClick={() => setAberto((v) => !v)}
        >
          <span className="relative block h-3.5 w-6">
            <span
              className={`absolute left-0 h-[1.5px] w-6 bg-current transition-transform duration-300 ${
                aberto ? "top-1/2 rotate-45" : "top-0"
              }`}
            />
            <span
              className={`absolute left-0 top-1/2 h-[1.5px] w-6 bg-current transition-opacity ${aberto ? "opacity-0" : ""}`}
            />
            <span
              className={`absolute left-0 h-[1.5px] w-6 bg-current transition-transform duration-300 ${
                aberto ? "top-1/2 -rotate-45" : "top-full"
              }`}
            />
          </span>
        </button>
      </div>

      <div id="menu-mobile" hidden={!aberto} className="border-t border-creme-300 bg-creme/95 backdrop-blur-md lg:hidden">
        <nav aria-label="Menu" className="container-site flex flex-col py-4">
          {site.nav.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setAberto(false)}
              className="border-b border-creme-300/70 py-3.5 font-serif text-[28px] font-semibold text-tinta"
            >
              {item.label}
            </a>
          ))}
          <button
            type="button"
            onClick={() => {
              setAberto(false);
              ir();
            }}
            className="btn-primario mt-5"
          >
            {site.ctas.header}
            <span className="seta" aria-hidden="true">
              →
            </span>
          </button>
        </nav>
      </div>
    </header>
  );
}
