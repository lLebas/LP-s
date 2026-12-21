"use client";

import { useEffect, useRef, useState } from "react";
import { compilarPrograma, dprLimitado, limitar, loopVisivel, reduzMovimento, temWebGL } from "@/lib/efeitos";

/**
 * BORDA ORGÂNICA (WebGL)
 * Canvas preso no topo da seção (bottom: calc(100% - 1px), altura 75vh): sobe sobre a foto
 * de cima e vai "comendo" a imagem com a cor da seção. O progresso vem do
 * getBoundingClientRect da própria seção (não do scrollY global).
 * Fallback (sem WebGL ou com prefers-reduced-motion): onda SVG estática.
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
float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 5; i++){ v += a * noise(p); p = p * 2.03 + 7.1; a *= .5; } return v; }

void main(){
  float asp = res.x / res.y;
  vec2 q = vec2(uv.x * asp, uv.y);
  // borda principal: ruído com domain warp, mais "viva" no meio do caminho
  float w = fbm(vec2(q.x * 1.3, t * .07));
  float n = fbm(vec2(q.x * 1.1 + w * 1.6, t * .05 + q.x * .1));
  float onda = (n - .5) * (.28 + .25 * sin(prog * 3.14159));
  float h = prog * 1.12 - .1 + onda;
  // ilhas que se soltam da borda e são engolidas logo depois
  float ilha = fbm(vec2(q.x * 3.2 - t * .03, q.y * 3.2 - t * .06 - prog * 2.));
  float d = uv.y - h;
  float aa = 1.6 / res.y;
  float corpo = 1. - smoothstep(-aa, aa, d);
  float gotas = (1. - smoothstep(-aa * 2., aa * 2., d - (ilha - .58) * .55)) * smoothstep(.02, .12, prog);
  float a = max(corpo, gotas * smoothstep(.16, 0., d));
  // sombra macia logo acima da borda, pra dar profundidade sobre a foto
  float sombra = (1. - smoothstep(0., .09, d)) * .22 * (1. - a);
  vec3 c = cor * a;
  gl_FragColor = vec4(c, a + sombra);
}`;

function hexParaRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.replace("#", ""), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export function BordaOrganica({ cor = "#2E3D30" }: { cor?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [estatico, setEstatico] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const secao = canvas?.parentElement;
    if (!canvas || !secao) return;
    if (reduzMovimento() || !temWebGL()) {
      setEstatico(true);
      return;
    }
    const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
    const prog = gl && compilarPrograma(gl, VERT, FRAG);
    if (!gl || !prog) {
      setEstatico(true);
      return;
    }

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
      cor: gl.getUniformLocation(prog, "cor"),
    };
    gl.uniform3f(u.cor, ...hexParaRgb(cor));
    gl.clearColor(0, 0, 0, 0);

    const ajustar = () => {
      const dpr = dprLimitado();
      const L = Math.round(canvas.clientWidth * dpr);
      const A = Math.round(canvas.clientHeight * dpr);
      if (canvas.width !== L || canvas.height !== A) {
        canvas.width = L;
        canvas.height = A;
        gl.viewport(0, 0, L, A);
        gl.uniform2f(u.res, L, A);
      }
    };
    ajustar();
    const ro = new ResizeObserver(ajustar);
    ro.observe(canvas);

    let suave = 0;
    const parar = loopVisivel(canvas, (agora) => {
      const r = secao.getBoundingClientRect();
      const vh = window.innerHeight;
      // 0 quando o topo da seção encosta no rodapé da tela, 1 quando chega a 15% do topo
      const alvo = limitar((vh - r.top) / (vh * 0.85));
      suave += (alvo - suave) * 0.12;
      gl.uniform1f(u.t, agora / 1000);
      gl.uniform1f(u.prog, suave);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    });

    return () => {
      parar();
      ro.disconnect();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [cor]);

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 h-[75vh] w-full ${estatico ? "hidden" : ""}`}
        style={{ bottom: "calc(100% - 1px)" }}
      />
      {estatico && (
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 160"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 h-[90px] w-full sm:h-[140px]"
          style={{ bottom: "calc(100% - 1px)" }}
        >
          <path
            fill={cor}
            d="M0 92c96-38 188-62 300-40s170 78 300 74 190-92 330-98 210 64 330 70 120-26 180-40V160H0Z"
          />
        </svg>
      )}
    </>
  );
}
