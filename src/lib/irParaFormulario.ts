"use client";

import { useCallback } from "react";

/** Evento que pré-seleciona o procedimento no formulário do topo. */
export const EVENTO_PROCEDIMENTO = "bia:procedimento";
export const ID_FORM = "form-hero";

const DURACAO = 550;
const ATRASO = 80;
const EASING = "cubic-bezier(.7,0,.2,1)";
/** De baixo pra cima: a última camada (creme) é a que cobre a tela. */
const CORES = ["#6B1F2E", "#2E3D30", "#FDF6EC"];
const ONDAS = [
  "M0 62C180 18 360 18 540 52s360 70 540 34 270-62 360-56V140H0Z",
  "M0 40c150 40 330 64 520 40S860 14 1040 30s300 48 400 30V140H0Z",
  "M0 70C200 30 340 8 560 36s380 74 560 52 240-50 320-60V140H0Z",
];

let rodando = false;

function reduzMovimento() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function formVisivel(el: HTMLElement) {
  const r = el.getBoundingClientRect();
  return r.top >= -24 && r.top < window.innerHeight * 0.55;
}

function topoDoForm(el: HTMLElement) {
  const header = window.innerWidth >= 1024 ? 96 : 76;
  return Math.max(0, el.getBoundingClientRect().top + window.scrollY - header);
}

function rolarSemAnimacao(y: number) {
  const html = document.documentElement;
  const antes = html.style.scrollBehavior;
  html.style.scrollBehavior = "auto";
  window.scrollTo(0, y);
  html.style.scrollBehavior = antes;
}

function focarEPulsar(el: HTMLElement) {
  const campo = el.querySelector<HTMLElement>(
    'input:not([type="hidden"]):not([tabindex="-1"]):not([type="checkbox"]), select',
  );
  campo?.focus({ preventScroll: true });
  el.classList.remove("pulso");
  void el.offsetWidth; // reinicia a animação
  el.classList.add("pulso");
  window.setTimeout(() => el.classList.remove("pulso"), 2400);
}

function criarCamadas(altura: number, onda: number) {
  const raiz = document.createElement("div");
  raiz.setAttribute("aria-hidden", "true");
  Object.assign(raiz.style, {
    position: "fixed",
    inset: "0",
    zIndex: "200",
    pointerEvents: "none",
    overflow: "hidden",
  });
  const camadas = CORES.map((cor, i) => {
    const c = document.createElement("div");
    Object.assign(c.style, {
      position: "absolute",
      left: "0",
      top: "0",
      width: "100%",
      height: `${altura + onda * 2}px`,
      transform: `translate3d(0, ${altura}px, 0)`,
      willChange: "transform", // só enquanto a animação existe: a camada é removida no fim
    });
    const svg = (virado: boolean) =>
      `<svg viewBox="0 0 1440 140" preserveAspectRatio="none" style="display:block;width:100%;height:${onda}px;${
        virado ? "transform:scaleY(-1);margin-top:-1px" : ""
      }"><path fill="${cor}" d="${ONDAS[i]}"/></svg>`;
    c.innerHTML = `${svg(false)}<div style="height:${altura + 2}px;margin-top:-1px;background:${cor}"></div>${svg(true)}`;
    raiz.appendChild(c);
    return c;
  });
  document.body.appendChild(raiz);
  return { raiz, camadas };
}

async function animarTransicao(destino: () => void) {
  const altura = window.innerHeight;
  const onda = Math.round(Math.min(170, Math.max(90, altura * 0.16)));
  const { raiz, camadas } = criarCamadas(altura, onda);

  try {
    // 1) sobem do rodapé e cobrem a tela
    await Promise.all(
      camadas.map(
        (c, i) =>
          c.animate(
            [{ transform: `translate3d(0, ${altura}px, 0)` }, { transform: `translate3d(0, ${-onda}px, 0)` }],
            { duration: DURACAO, delay: i * ATRASO, easing: EASING, fill: "forwards" },
          ).finished,
      ),
    );

    // 2) tela coberta: pula até o formulário
    destino();

    // 3) continuam subindo e saem pelo topo (a de cima sai primeiro, revelando as outras)
    await Promise.all(
      camadas.map(
        (c, i) =>
          c.animate(
            [
              { transform: `translate3d(0, ${-onda}px, 0)` },
              { transform: `translate3d(0, ${-(altura + onda * 2)}px, 0)` },
            ],
            { duration: DURACAO, delay: (camadas.length - 1 - i) * ATRASO, easing: EASING, fill: "forwards" },
          ).finished,
      ),
    );
  } finally {
    raiz.remove();
  }
}

/** Leva a pessoa até o formulário do topo (com a transição de ondas). */
export async function irParaFormulario(procedimento?: string) {
  if (procedimento) {
    window.dispatchEvent(new CustomEvent(EVENTO_PROCEDIMENTO, { detail: procedimento }));
  }
  const form = document.getElementById(ID_FORM);
  if (!form) {
    window.location.href = "/#" + ID_FORM;
    return;
  }

  if (formVisivel(form)) {
    focarEPulsar(form);
    return;
  }

  if (reduzMovimento() || typeof form.animate !== "function") {
    window.scrollTo({ top: topoDoForm(form), behavior: "smooth" });
    window.setTimeout(() => focarEPulsar(form), 500);
    return;
  }

  if (rodando) return;
  rodando = true;
  try {
    // deixa o navegador pintar o clique antes de montar as camadas (INP baixo)
    await new Promise<void>((r) => requestAnimationFrame(() => setTimeout(r, 0)));
    await animarTransicao(() => rolarSemAnimacao(topoDoForm(form)));
  } finally {
    rodando = false;
  }
  focarEPulsar(form);
}

export function useIrParaFormulario() {
  return useCallback((procedimento?: string) => {
    void irParaFormulario(procedimento);
  }, []);
}
