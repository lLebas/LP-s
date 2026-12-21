"use client";

/** Utilidades comuns aos efeitos (WebGL, rAF, IntersectionObserver). */

export function reduzMovimento(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function ehMobile(): boolean {
  return window.matchMedia("(max-width: 767px), (pointer: coarse)").matches;
}

/** DPR máximo 1.5 no celular e 2 no desktop. */
export function dprLimitado(): number {
  return Math.min(window.devicePixelRatio || 1, ehMobile() ? 1.5 : 2);
}

export function temWebGL(): boolean {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl") || c.getContext("experimental-webgl"));
  } catch {
    return false;
  }
}

export const limitar = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));

/**
 * Loop de requestAnimationFrame que só roda enquanto `alvo` está na tela.
 * Retorna a função de limpeza.
 */
export function loopVisivel(
  alvo: Element,
  quadro: (agora: number) => void,
  opcoes: IntersectionObserverInit = { rootMargin: "100px 0px" },
): () => void {
  let id = 0;
  let ativo = false;
  const passo = (t: number) => {
    if (!ativo) return;
    quadro(t);
    id = requestAnimationFrame(passo);
  };
  const obs = new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !ativo) {
      ativo = true;
      id = requestAnimationFrame(passo);
    } else if (!e.isIntersecting && ativo) {
      ativo = false;
      cancelAnimationFrame(id);
    }
  }, opcoes);
  obs.observe(alvo);
  return () => {
    ativo = false;
    cancelAnimationFrame(id);
    obs.disconnect();
  };
}

export function compilarPrograma(gl: WebGLRenderingContext, vert: string, frag: string): WebGLProgram | null {
  const prog = gl.createProgram();
  if (!prog) return null;
  for (const [tipo, fonte] of [
    [gl.VERTEX_SHADER, vert],
    [gl.FRAGMENT_SHADER, frag],
  ] as const) {
    const s = gl.createShader(tipo);
    if (!s) return null;
    gl.shaderSource(s, fonte);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.warn("[efeito] shader:", gl.getShaderInfoLog(s));
      return null;
    }
    gl.attachShader(prog, s);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.warn("[efeito] link:", gl.getProgramInfoLog(prog));
    return null;
  }
  return prog;
}
