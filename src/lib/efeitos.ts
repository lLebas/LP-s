"use client";

/** Utilidades comuns aos efeitos (WebGL, rAF, IntersectionObserver). */

export function reduzMovimento(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function ehMobile(): boolean {
  return window.matchMedia("(max-width: 767px), (pointer: coarse)").matches;
}

/** Aparelho modesto: efeitos WebGL usam o fallback estático. */
export function dispositivoFraco(): boolean {
  const nav = navigator as Navigator & { deviceMemory?: number };
  return (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4;
}

/** DPR entre 1 e 1.5 no desktop; 1 no celular. */
export function dprLimitado(): number {
  return Math.max(1, Math.min(window.devicePixelRatio || 1, ehMobile() ? 1 : 1.5));
}

export function temWebGL(): boolean {
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return !!gl;
  } catch {
    return false;
  }
}

/** Usa o fallback estático? (reduced-motion, sem WebGL ou aparelho fraco) */
export function usarEstatico(): boolean {
  return reduzMovimento() || dispositivoFraco() || !temWebGL();
}

export const limitar = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));

/**
 * Controle de um loop de requestAnimationFrame que só roda enquanto `alvo` está
 * na tela e a aba está visível. `quadro` devolve false para dormir; chame
 * `acordar()` para voltar a rodar (ex.: depois de uma interação).
 */
export function criarLoop(
  alvo: Element,
  quadro: (agora: number) => boolean | void,
  opcoes: IntersectionObserverInit = { rootMargin: "80px 0px" },
) {
  let id = 0;
  let rodando = false;
  let naTela = false;
  let dormindo = false;

  const passo = (t: number) => {
    if (!rodando) return;
    if (quadro(t) === false) {
      dormindo = true;
      rodando = false;
      return;
    }
    id = requestAnimationFrame(passo);
  };
  const iniciar = () => {
    if (rodando || !naTela || document.hidden || dormindo) return;
    rodando = true;
    id = requestAnimationFrame(passo);
  };
  const parar = () => {
    rodando = false;
    cancelAnimationFrame(id);
  };
  const obs = new IntersectionObserver(([e]) => {
    naTela = e.isIntersecting;
    if (naTela) iniciar();
    else parar();
  }, opcoes);
  obs.observe(alvo);
  const aba = () => (document.hidden ? parar() : iniciar());
  document.addEventListener("visibilitychange", aba);

  return {
    acordar() {
      dormindo = false;
      iniciar();
    },
    destruir() {
      parar();
      obs.disconnect();
      document.removeEventListener("visibilitychange", aba);
    },
  };
}

/** Espera um frame (para quebrar trabalho pesado em pedaços menores que 50ms). */
export const proximoQuadro = () => new Promise<void>((r) => requestAnimationFrame(() => setTimeout(r, 0)));

/**
 * Compila sem travar o main thread: com KHR_parallel_shader_compile o status é consultado
 * só quando a GPU termina (polling por frame), em vez de bloquear no getProgramParameter.
 */
export async function compilarProgramaAsync(
  gl: WebGLRenderingContext,
  vert: string,
  frag: string,
  cancelado: () => boolean = () => false,
): Promise<WebGLProgram | null> {
  const ext = gl.getExtension("KHR_parallel_shader_compile") as { COMPLETION_STATUS_KHR: number } | null;
  const prog = gl.createProgram();
  if (!prog) return null;
  const shaders: WebGLShader[] = [];
  for (const [tipo, fonte] of [
    [gl.VERTEX_SHADER, vert],
    [gl.FRAGMENT_SHADER, frag],
  ] as const) {
    const sh = gl.createShader(tipo);
    if (!sh) return null;
    gl.shaderSource(sh, fonte);
    gl.compileShader(sh);
    gl.attachShader(prog, sh);
    shaders.push(sh);
  }
  gl.linkProgram(prog);
  if (ext) {
    while (!gl.getProgramParameter(prog, ext.COMPLETION_STATUS_KHR)) {
      await proximoQuadro();
      if (cancelado() || gl.isContextLost()) return null;
    }
  }
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    shaders.forEach((sh) => {
      const log = gl.getShaderInfoLog(sh);
      if (log) console.warn("[efeito] shader:", log);
    });
    console.warn("[efeito] link:", gl.getProgramInfoLog(prog));
    return null;
  }
  return prog;
}
