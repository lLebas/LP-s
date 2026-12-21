"use client";

import { memo, useEffect, useRef, useState } from "react";
import { compilarProgramaAsync, criarLoop, dprLimitado, limitar, usarEstatico } from "@/lib/efeitos";
import { ouvirScroll, tela } from "@/lib/scroll";
import { BordaEstatica } from "@/components/efeitos/BordaEstatica";

/**
 * BORDA ORGÂNICA (WebGL)
 * Canvas preso no topo da seção (bottom: calc(100% - 1px), altura 75vh): sobe sobre a foto
 * de cima e vai "comendo" a imagem com a cor da seção.
 * - progresso vem da posição da seção, medida só no ResizeObserver (nunca no loop);
 * - um único contexto WebGL, criado uma vez e liberado no unmount;
 * - rAF só com a seção na tela e a aba visível; 30fps quando o scroll está parado.
 */

const VERT = `attribute vec2 p; varying vec2 uv;
void main(){ uv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;

const FRAG = `precision mediump float;
varying vec2 uv;
uniform vec2 res;
uniform float t, prog;
uniform vec3 cor;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 4; i++){ v += a * noise(p); p = p * 2.03 + 7.1; a *= .5; } return v; }

void main(){
  float asp = res.x / res.y;
  vec2 q = vec2(uv.x * asp, uv.y);
  float w = fbm(vec2(q.x * 1.3, t * .07));
  float n = fbm(vec2(q.x * 1.1 + w * 1.6, t * .05 + q.x * .1));
  float onda = (n - .5) * (.28 + .25 * sin(prog * 3.14159));
  float h = prog * 1.12 - .1 + onda;
  float ilha = fbm(vec2(q.x * 3.2 - t * .03, q.y * 3.2 - t * .06 - prog * 2.));
  float d = uv.y - h;
  float aa = 1.6 / res.y;
  float corpo = 1. - smoothstep(-aa, aa, d);
  float gotas = (1. - smoothstep(-aa * 2., aa * 2., d - (ilha - .58) * .55)) * smoothstep(.02, .12, prog);
  float a = max(corpo, gotas * smoothstep(.16, 0., d));
  float sombra = (1. - smoothstep(0., .09, d)) * .22 * (1. - a);
  gl_FragColor = vec4(cor * a, a + sombra);
}`;

function hexParaRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.replace("#", ""), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export const BordaOrganica = memo(function BordaOrganica({ cor = "#2E3D30" }: { cor?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [estatico, setEstatico] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const secao = canvas?.parentElement;
    if (!canvas || !secao) return;
    if (usarEstatico()) {
      setEstatico(true);
      return;
    }
    const gl = canvas.getContext("webgl", {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
    });
    if (!gl) {
      setEstatico(true);
      return;
    }
    let vivo = true;
    let limpar = () => {};
    // compila em paralelo (sem travar o main thread) e só então monta o resto
    void compilarProgramaAsync(gl, VERT, FRAG, () => !vivo).then((prog) => {
      if (!vivo) return;
      if (!prog) {
        setEstatico(true);
        return;
      }
      limpar = montar(gl, prog);
    });
    return () => {
      vivo = false;
      limpar();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };

    function montar(gl: WebGLRenderingContext, prog: WebGLProgram) {
      const canvas = canvasRef.current!;
      const secao = canvas.parentElement!;
      gl.useProgram(prog);
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, "p");
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      const u = {
        res: gl.getUniformLocation(prog, "res"),
        t: gl.getUniformLocation(prog, "t"),
        prog: gl.getUniformLocation(prog, "prog"),
      };
      gl.uniform3f(gl.getUniformLocation(prog, "cor"), ...hexParaRgb(cor));
      gl.clearColor(0, 0, 0, 0);

      // medidas: só no resize
      let topoSecao = 0;
      const medir = () => {
        const dpr = dprLimitado();
        const L = Math.round(canvas.clientWidth * dpr);
        const A = Math.round(canvas.clientHeight * dpr);
        if (canvas.width !== L || canvas.height !== A) {
          canvas.width = L;
          canvas.height = A;
          gl.viewport(0, 0, L, A);
          gl.uniform2f(u.res, L, A);
        }
        topoSecao = secao.getBoundingClientRect().top + window.scrollY;
      };
      medir();
      const ro = new ResizeObserver(medir);
      ro.observe(canvas);
      ro.observe(document.documentElement);

      const progresso = () => {
        const topo = topoSecao - tela.y;
        // começa direto: a borda já aparece quando a faixa entra na tela
        return limitar((tela.vh * 1.45 - topo) / (tela.vh * 1.3), 0.1, 1);
      };

      let suave = progresso();
      let ultimoDesenho = 0;
      const loop = criarLoop(canvas, (agora) => {
        const alvo = progresso();
        const mexendo = Math.abs(alvo - suave) > 0.0005;
        suave += (alvo - suave) * 0.14;
        // no máximo 60fps; parado, 30fps só para a borda "respirar"
        if (agora - ultimoDesenho < (mexendo ? 15 : 32)) return;
        ultimoDesenho = agora;
        gl.uniform1f(u.t, agora / 1000);
        gl.uniform1f(u.prog, suave);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      });
      const parar = ouvirScroll(() => loop.acordar());

      return () => {
        parar();
        loop.destruir();
        ro.disconnect();
        gl.deleteBuffer(buf);
        gl.deleteProgram(prog);
      };
    }
    // contexto criado uma única vez
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (estatico) return <BordaEstatica cor={cor} />;
  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 h-[75vh] w-full"
      style={{ bottom: "calc(100% - 1px)" }}
    />
  );
});
