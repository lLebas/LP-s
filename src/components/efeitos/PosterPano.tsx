"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { compilarPrograma, dprLimitado, loopVisivel, reduzMovimento, temWebGL } from "@/lib/efeitos";
import { MapaModal } from "@/components/MapaModal";

/**
 * PÔSTER DE PANO (adaptado de referencias/poster-de-pano.html)
 * Um único cartaz de tecido (grade 13x19, simulação de Verlet da referência) que balança
 * de leve com o mouse e com o scroll. Clique: o pano amassa (aperta = 1), cresce até
 * ocupar a tela e faz crossfade pro modal do Google Maps. Ao fechar, volta a esticar.
 * Eventos só no canvas. Fallback: card estático que abre o mesmo modal.
 */

const COL = 13;
const LIN = 19;
const ALT = 1.5; // altura / largura do cartaz
const N = COL * LIN;
const ESC = 1.12; // tamanho do cartaz no clip space (altura = ALT * ESC)
const TEX_L = 640;

const VERT = `attribute vec3 p, n; attribute vec2 uv; uniform vec2 centro, gira; uniform float prop; varying vec3 vn; varying vec2 vuv;
void main(){ vuv = uv; mat2 g = mat2(gira.x, gira.y, -gira.y, gira.x); vec2 q = g * p.xy + centro; vn = vec3(normalize(g[0]) * n.x + normalize(g[1]) * n.y, n.z);
  float w = 1. - p.z * length(gira) * .18; gl_Position = vec4(q.x / prop, q.y, -p.z * .3, w); }`;

const FRAG = `precision mediump float; uniform sampler2D img; uniform float some; varying vec3 vn; varying vec2 vuv;
void main(){ vec3 n = normalize(vn); if(n.z < 0.) n = -n; vec3 l = normalize(vec3(-.45, .55, .9));
  float luz = .34 + .84 * max(0., dot(n, l)), brilho = pow(max(0., dot(n, normalize(l + vec3(0, 0, 1)))), 30.) * .1 * (1. - n.z * n.z) * 4.;
  vec3 c = texture2D(img, vuv).rgb * min(luz, 1.04) + brilho; gl_FragColor = vec4(c, 1.) * some; }`;

/** Textura do cartaz: fundo vinho, pin creme e os textos. */
function desenharCartaz(): HTMLCanvasElement {
  const { poster } = site.localizacao;
  const L = TEX_L;
  const A = Math.round(L * ALT);
  const c = document.createElement("canvas");
  c.width = L;
  c.height = A;
  const x = c.getContext("2d")!;
  x.fillStyle = "#6B1F2E";
  x.fillRect(0, 0, L, A);

  // moldura fina
  x.strokeStyle = "rgba(253,246,236,.35)";
  x.lineWidth = 3;
  x.strokeRect(L * 0.06, L * 0.06, L * 0.88, A - L * 0.12);

  // pin
  const cx = L / 2;
  const cy = A * 0.3;
  const r = L * 0.13;
  x.fillStyle = "#FDF6EC";
  x.beginPath();
  x.arc(cx, cy, r, Math.PI * 0.82, Math.PI * 0.18);
  x.lineTo(cx, cy + r * 2.05);
  x.closePath();
  x.fill();
  x.fillStyle = "#6B1F2E";
  x.beginPath();
  x.arc(cx, cy, r * 0.42, 0, Math.PI * 2);
  x.fill();

  x.textAlign = "center";
  x.fillStyle = "#FDF6EC";
  x.font = `600 ${Math.round(L * 0.15)}px "Cormorant Garamond", Georgia, serif`;
  x.fillText(poster.titulo, cx, A * 0.63, L * 0.84);
  x.fillStyle = "#E9B8BC";
  x.font = `500 ${Math.round(L * 0.048)}px "Inter Variable", Arial, sans-serif`;
  x.fillText(poster.linha, cx, A * 0.71, L * 0.84);

  // chamada
  x.strokeStyle = "rgba(253,246,236,.6)";
  x.lineWidth = 2;
  const bw = L * 0.62;
  const bh = L * 0.1;
  const by = A * 0.8;
  const rr = bh / 2;
  const bx = cx - bw / 2;
  x.beginPath();
  x.moveTo(bx + rr, by);
  x.arcTo(bx + bw, by, bx + bw, by + bh, rr);
  x.arcTo(bx + bw, by + bh, bx, by + bh, rr);
  x.arcTo(bx, by + bh, bx, by, rr);
  x.arcTo(bx, by, bx + bw, by, rr);
  x.closePath();
  x.stroke();
  x.fillStyle = "#FDF6EC";
  x.font = `600 ${Math.round(L * 0.042)}px "Inter Variable", Arial, sans-serif`;
  x.fillText(poster.chamada, cx, by + bh * 0.64, bw * 0.9);
  return c;
}

export function PosterPano() {
  const caixa = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [estatico, setEstatico] = useState(false);
  const [modal, setModal] = useState(false);
  const [crescido, setCrescido] = useState(false);
  const estado = useRef({ apertaAlvo: 0, aberto: false });
  const abrirRef = useRef<() => void>(() => {});

  // ── abrir / fechar ───────────────────────────────────────
  const abrir = () => {
    if (estado.current.aberto) return;
    estado.current.aberto = true;
    if (estatico || reduzMovimento()) {
      setModal(true);
      return;
    }
    estado.current.apertaAlvo = 1; // amassa
    window.setTimeout(() => setCrescido(true), 260); // cresce até ocupar a tela
    window.setTimeout(() => setModal(true), 620); // crossfade pro mapa
  };
  abrirRef.current = abrir;

  const fechar = () => {
    setModal(false);
    setCrescido(false);
    estado.current.apertaAlvo = 0; // volta a esticar
    window.setTimeout(() => {
      estado.current.aberto = false;
      canvasRef.current?.focus({ preventScroll: true });
    }, 450);
  };

  // transform do "crescer até ocupar a tela"
  const [transformGrande, setTransformGrande] = useState<string>("none");
  useEffect(() => {
    if (!crescido || !caixa.current) {
      setTransformGrande("none");
      return;
    }
    const r = caixa.current.getBoundingClientRect();
    const s = Math.max(window.innerWidth / r.width, window.innerHeight / r.height) * 1.15;
    const dx = window.innerWidth / 2 - (r.left + r.width / 2);
    const dy = window.innerHeight / 2 - (r.top + r.height / 2);
    setTransformGrande(`translate(${dx}px, ${dy}px) scale(${s})`);
  }, [crescido]);

  // ── WebGL + simulação ────────────────────────────────────
  useEffect(() => {
    const tela = canvasRef.current;
    if (!tela) return;
    if (reduzMovimento() || !temWebGL()) {
      setEstatico(true);
      return;
    }
    const gl = tela.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: true });
    const prog = gl && compilarPrograma(gl, VERT, FRAG);
    if (!gl || !prog) {
      setEstatico(true);
      return;
    }
    gl.useProgram(prog);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);
    const at = ["p", "n", "uv"].map((n) => gl.getAttribLocation(prog, n));
    const u = Object.fromEntries(
      ["centro", "gira", "prop", "some"].map((n) => [n, gl.getUniformLocation(prog, n)]),
    ) as Record<string, WebGLUniformLocation | null>;
    at.forEach((a) => gl.enableVertexAttribArray(a));

    // malha
    const uvs: number[] = [];
    const ind: number[] = [];
    const elos: [number, number, number][] = [];
    const plano = new Float32Array(N * 3);
    for (let j = 0; j < LIN; j++)
      for (let i = 0; i < COL; i++) {
        const k = j * COL + i;
        const d = 1 / (COL - 1);
        const e = ALT / (LIN - 1);
        uvs.push(i / (COL - 1), j / (LIN - 1));
        plano[k * 3] = i * d - 0.5;
        plano[k * 3 + 1] = ALT / 2 - j * e;
        if (i < COL - 1) elos.push([k, k + 1, d]);
        if (j < LIN - 1) elos.push([k, k + COL, e]);
        if (i < COL - 2) elos.push([k, k + 2, d * 2]);
        if (j < LIN - 2) elos.push([k, k + COL * 2, e * 2]);
        if (i < COL - 1 && j < LIN - 1) {
          elos.push([k, k + COL + 1, Math.hypot(d, e)]);
          ind.push(k, k + COL, k + 1, k + 1, k + COL, k + COL + 1);
        }
      }
    const bUv = gl.createBuffer();
    const bP = gl.createBuffer();
    const bN = gl.createBuffer();
    const nor = new Float32Array(N * 3);
    gl.bindBuffer(gl.ARRAY_BUFFER, bUv);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(uvs), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ind), gl.STATIC_DRAW);

    const tx = gl.createTexture();
    const carregarTextura = () => {
      gl.bindTexture(gl.TEXTURE_2D, tx);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, desenharCartaz());
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    };
    carregarTextura();
    // redesenha quando as fontes da página terminarem de carregar
    void document.fonts?.ready.then(carregarTextura);

    const p = plano.slice();
    const ant = plano.slice();
    const F = 1.3; // fase da dobra
    let aperta = 0;
    let vento = 0;
    let prop = 1;
    // toque/mouse
    const toque = { x: 0, y: 0, vx: 0, vy: 0, ativo: false };

    function mexe(t: number) {
      const mola = 0.05 * (1 - aperta) ** 2;
      const fecha = 0.011 * aperta;
      for (let k = 0; k < N; k++) {
        const a = k * 3;
        const x = plano[a];
        const y = plano[a + 1];
        const solto = (ALT / 2 - y) / ALT; // 0 no topo, 1 embaixo: a base balança mais
        const dobra = Math.sin(x * 11 + F) * Math.cos(y * 8 - F * 2) + 0.6 * Math.sin((x + y) * 17 + F * 3);
        const brisa = 0.0009 * Math.sin(t * 1.3 + x * 3 + y * 2) * solto;
        const g = [
          (x - p[a]) * mola - p[a] * fecha,
          (y - p[a + 1]) * mola - p[a + 1] * fecha,
          -p[a + 2] * (mola + 0.004) + dobra * 0.012 * aperta + (brisa + vento * 0.004 * Math.sin(x * 4 + t * 2)) * solto * (1 - aperta),
        ];
        if (toque.ativo && aperta < 0.5) {
          const dx = x - toque.x;
          const dy = y - toque.y;
          const f = Math.exp(-(dx * dx + dy * dy) / 0.02);
          g[2] += (toque.vx * 0.6 - toque.vy * 0.4) * f * 0.02;
          g[0] += toque.vx * f * 0.002;
        }
        for (let e = 0; e < 3; e++) {
          const v = (p[a + e] - ant[a + e]) * 0.9;
          ant[a + e] = p[a + e];
          p[a + e] += v + g[e];
        }
      }
      for (let volta = 0; volta < 4; volta++)
        for (const [A0, B0, d] of elos) {
          const A = A0 * 3;
          const B = B0 * 3;
          const x = p[B] - p[A];
          const y = p[B + 1] - p[A + 1];
          const z = p[B + 2] - p[A + 2];
          const r = Math.hypot(x, y, z) || 1e-6;
          const c = ((r - d) / r) * (r > d ? 0.5 : 0.22);
          p[A] += x * c;
          p[A + 1] += y * c;
          p[A + 2] += z * c;
          p[B] -= x * c;
          p[B + 1] -= y * c;
          p[B + 2] -= z * c;
        }
    }

    function pinta(giro: number) {
      const g = (i: number, j: number) => (Math.min(LIN - 1, Math.max(0, j)) * COL + Math.min(COL - 1, Math.max(0, i))) * 3;
      for (let j = 0; j < LIN; j++)
        for (let i = 0; i < COL; i++) {
          const e = g(i - 1, j);
          const d = g(i + 1, j);
          const c = g(i, j - 1);
          const b = g(i, j + 1);
          const k = (j * COL + i) * 3;
          const x1 = p[d] - p[e];
          const y1 = p[d + 1] - p[e + 1];
          const z1 = p[d + 2] - p[e + 2];
          const x2 = p[c] - p[b];
          const y2 = p[c + 1] - p[b + 1];
          const z2 = p[c + 2] - p[b + 2];
          nor[k] = y1 * z2 - z1 * y2;
          nor[k + 1] = z1 * x2 - x1 * z2;
          nor[k + 2] = x1 * y2 - y1 * x2;
        }
      gl!.bindBuffer(gl!.ARRAY_BUFFER, bUv);
      gl!.vertexAttribPointer(at[2], 2, gl!.FLOAT, false, 0, 0);
      for (const [b, v, a] of [
        [bP, p, at[0]],
        [bN, nor, at[1]],
      ] as const) {
        gl!.bindBuffer(gl!.ARRAY_BUFFER, b);
        gl!.bufferData(gl!.ARRAY_BUFFER, v, gl!.DYNAMIC_DRAW);
        gl!.vertexAttribPointer(a, 3, gl!.FLOAT, false, 0, 0);
      }
      gl!.bindTexture(gl!.TEXTURE_2D, tx);
      gl!.uniform1f(u.prop, prop);
      gl!.uniform2f(u.centro, 0, 0);
      gl!.uniform2f(u.gira, Math.cos(giro) * ESC, Math.sin(giro) * ESC);
      gl!.uniform1f(u.some, 1);
      gl!.clear(gl!.COLOR_BUFFER_BIT | gl!.DEPTH_BUFFER_BIT);
      gl!.drawElements(gl!.TRIANGLES, ind.length, gl!.UNSIGNED_SHORT, 0);
    }

    // ── eventos (só no canvas) ─────────────────────────────
    const paraPlano = (e: PointerEvent) => {
      const r = tela.getBoundingClientRect();
      const cx = ((e.clientX - r.left) / r.width) * 2 - 1;
      const cy = 1 - ((e.clientY - r.top) / r.height) * 2;
      return { x: (cx * prop) / ESC, y: cy / ESC };
    };
    const mover = (e: PointerEvent) => {
      const q = paraPlano(e);
      if (toque.ativo) {
        toque.vx = q.x - toque.x;
        toque.vy = q.y - toque.y;
      }
      toque.x = q.x;
      toque.y = q.y;
      toque.ativo = true;
    };
    const sair = () => {
      toque.ativo = false;
      toque.vx = toque.vy = 0;
    };
    let inicioToque: { x: number; y: number } | null = null;
    const baixar = (e: PointerEvent) => {
      inicioToque = { x: e.clientX, y: e.clientY };
    };
    const subir = (e: PointerEvent) => {
      // toque que virou rolagem não abre o mapa
      if (inicioToque && Math.hypot(e.clientX - inicioToque.x, e.clientY - inicioToque.y) < 10) abrirRef.current();
      inicioToque = null;
    };
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        abrirRef.current();
      }
    };
    tela.addEventListener("pointermove", mover);
    tela.addEventListener("pointerleave", sair);
    tela.addEventListener("pointerdown", baixar);
    tela.addEventListener("pointerup", subir);
    tela.addEventListener("keydown", tecla);

    // scroll: só o deslocamento (passivo, nunca bloqueia a rolagem)
    let ultimoScroll = window.scrollY;

    const parar = loopVisivel(tela, (agora) => {
      const dpr = dprLimitado();
      const L = Math.round(tela.clientWidth * dpr);
      const A = Math.round(tela.clientHeight * dpr);
      if (tela.width !== L || tela.height !== A) {
        tela.width = L;
        tela.height = A;
        gl.viewport(0, 0, L, A);
      }
      prop = L / A;
      const sy = window.scrollY;
      vento += (sy - ultimoScroll) * 0.02;
      ultimoScroll = sy;
      vento = Math.max(-3, Math.min(3, vento * 0.92));
      aperta += (estado.current.apertaAlvo - aperta) * 0.09;
      toque.vx *= 0.85;
      toque.vy *= 0.85;
      const t = agora / 1000;
      mexe(t);
      pinta(Math.sin(t * 0.6) * 0.015 + vento * 0.01);
    });

    return () => {
      parar();
      tela.removeEventListener("pointermove", mover);
      tela.removeEventListener("pointerleave", sair);
      tela.removeEventListener("pointerdown", baixar);
      tela.removeEventListener("pointerup", subir);
      tela.removeEventListener("keydown", tecla);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, []);

  const { poster } = site.localizacao;

  return (
    <>
      <div
        ref={caixa}
        className="relative mx-auto aspect-[2/3] w-full max-w-[360px] lg:max-w-[400px]"
        style={{
          transform: transformGrande,
          transition: "transform .65s cubic-bezier(.7,0,.2,1), opacity .4s ease",
          opacity: modal ? 0 : 1,
          zIndex: crescido ? 160 : undefined,
          position: "relative",
        }}
      >
        {!estatico ? (
          <canvas
            ref={canvasRef}
            tabIndex={0}
            role="button"
            aria-label={`${poster.titulo}, ${poster.linha}. ${poster.chamada}`}
            className="h-full w-full cursor-pointer rounded-[4px] [filter:drop-shadow(0_18px_22px_rgba(0,0,0,.35))]"
            style={{ touchAction: "pan-y" }}
          />
        ) : (
          <button
            type="button"
            onClick={abrir}
            className="flex h-full w-full flex-col items-center justify-center gap-5 rounded-[6px] bg-vinho p-8 text-center text-creme shadow-[0_24px_40px_-16px_rgba(0,0,0,0.5)] ring-1 ring-inset ring-creme/30"
          >
            <svg viewBox="0 0 24 24" className="h-16 w-16 text-creme" fill="currentColor" aria-hidden="true">
              <path d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z" />
            </svg>
            <span className="font-serif text-[44px] font-semibold leading-none">{poster.titulo}</span>
            <span className="text-[15px] text-rose">{poster.linha}</span>
            <span className="mt-2 rounded-full border border-creme/60 px-5 py-2 text-[14px] font-semibold">
              {poster.chamada}
            </span>
          </button>
        )}
      </div>
      {modal && <MapaModal aoFechar={fechar} />}
    </>
  );
}
