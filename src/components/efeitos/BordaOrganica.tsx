"use client";

import { memo, useEffect, useRef, useState } from "react";
import { compilarProgramaAsync, criarLoop, dprLimitado, limitar, usarEstatico } from "@/lib/efeitos";
import { ouvirScroll, tela } from "@/lib/scroll";
import { BordaEstatica } from "@/components/efeitos/BordaEstatica";

/**
 * BORDA ORGÂNICA (WebGL)
 * Canvas preso no topo da seção verde (bottom: calc(100% - 1px)) com a MESMA altura da seção
 * da foto + 2px de sobreposição: sobe sobre a foto e vai "comendo" a imagem com a cor da seção.
 * - progresso 0 → 1 entre "topo da foto entra na tela" e "topo da seção verde chega ao topo";
 * - abaixo da linha da borda o shader pinta 100% da cor (alfa 1, premultiplicado), então nunca
 *   sobra faixa da foto embaixo; em 1 a borda cobre a foto inteira;
 * - tamanho só no ResizeObserver, arredondado em px (sem costura);
 * - um único contexto WebGL; rAF só com a seção na tela e a aba visível.
 */

const VERT = `attribute vec2 p; varying vec2 uv;
void main(){ uv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;

const FRAG = `precision highp float;
varying vec2 uv;
uniform vec2 res;
uniform float t, prog, dpr;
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
  float n = fbm(vec2(q.x * 1.1 + w * 1.6, t * .05 + q.x * .1)) - .5;
  // linha da borda: começa rente ao chão do canvas e sobe até passar do topo
  float amp = .05 + .16 * sin(prog * 3.14159);
  float h = .03 + prog * 1.04 + n * amp * 2.;
  h = max(h, .012);                               // nunca deixa a base descoberta
  h = max(h, smoothstep(.94, 1., prog) * 1.05);   // em 1: cobre tudo
  float d = uv.y - h;
  float aa = .75 * dpr / res.y;                   // ~1px css de antialias, nítido
  float corpo = 1. - smoothstep(-aa, aa, d);
  // gotas acima da linha (nunca abrem buraco embaixo dela)
  float ilha = fbm(vec2(q.x * 3.2 - t * .03, q.y * 3.2 - t * .06 - prog * 2.));
  float gotas = (1. - smoothstep(-aa, aa, d - (ilha - .58) * .45)) * smoothstep(.02, .12, prog) * step(0., d);
  float a = max(corpo, gotas * step(d, .12));
  gl_FragColor = vec4(cor * a, a);                // premultiplicado: em a = 1 é exatamente a cor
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
        dpr: gl.getUniformLocation(prog, "dpr"),
      };
      gl.uniform3f(gl.getUniformLocation(prog, "cor"), ...hexParaRgb(cor));
      gl.clearColor(0, 0, 0, 0);

      gl.uniform1f(u.dpr, 1);

      // medidas: só no ResizeObserver (nunca dentro do loop)
      const foto = secao.previousElementSibling as HTMLElement | null;
      let inicio = 0; // scrollY em que o topo da foto entra pela base da tela
      let fim = 1; // scrollY em que o topo da seção verde chega ao topo da tela
      const medir = () => {
        const dpr = dprLimitado();
        const fotoAltura = Math.round(foto?.offsetHeight ?? window.innerHeight * 0.75);
        const alturaCss = fotoAltura + 2; // +2px de sobreposição
        const larguraCss = Math.round(secao.clientWidth);
        canvas.style.height = `${alturaCss}px`;
        const L = Math.round(larguraCss * dpr);
        const A = Math.round(alturaCss * dpr);
        if (canvas.width !== L || canvas.height !== A) {
          canvas.width = L;
          canvas.height = A;
          gl.viewport(0, 0, L, A);
          gl.uniform2f(u.res, L, A);
        }
        gl.uniform1f(u.dpr, dpr);
        const topoVerde = secao.getBoundingClientRect().top + window.scrollY;
        const topoFoto = topoVerde - fotoAltura;
        inicio = topoFoto - window.innerHeight;
        fim = Math.max(inicio + 1, topoVerde);
        loop?.acordar();
      };

      const progresso = () => limitar((tela.y - inicio) / (fim - inicio));

      let suave = progresso();
      let ultimoDesenho = 0;
      const loop = criarLoop(canvas, (agora) => {
        const alvo = progresso();
        const mexendo = Math.abs(alvo - suave) > 0.0005;
        suave += (alvo - suave) * 0.3;
        // no máximo 60fps; parado, 30fps só para a borda "respirar"
        if (agora - ultimoDesenho < (mexendo ? 15 : 32)) return;
        ultimoDesenho = agora;
        gl.uniform1f(u.t, agora / 1000);
        gl.uniform1f(u.prog, suave);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      });
      const parar = ouvirScroll(() => loop.acordar());
      medir();
      suave = progresso();
      const ro = new ResizeObserver(medir);
      ro.observe(secao);
      if (foto) ro.observe(foto);
      ro.observe(document.documentElement);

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
      className="pointer-events-none absolute inset-x-0 h-[calc(100vh+2px)] w-full"
      style={{ bottom: "calc(100% - 1px)" }}
    />
  );
});
