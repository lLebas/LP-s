"use client";

import { memo, useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { compilarProgramaAsync, criarLoop, dprLimitado, ehMobile, reduzMovimento, usarEstatico } from "@/lib/efeitos";
import { ouvirScroll } from "@/lib/scroll";
import { MapaModal } from "@/components/MapaModal";
import { PosterEstatico, SombraPoster } from "@/components/efeitos/PosterEstatico";

/**
 * PÔSTER DE PANO (adaptado de referencias/poster-de-pano.html)
 * Cartaz de tecido (Verlet) que balança com o mouse/toque e com o scroll.
 * Clique: o pano amassa, cresce até ocupar a tela e faz crossfade pro modal do Google Maps.
 *
 * Performance:
 * - grade 13x19 no desktop / 11x16 no celular, 2 iterações de constraint;
 * - física a 30fps (passo fixo), render a 60fps interpolando entre os dois últimos passos;
 * - a simulação DORME quando o pano para, até a próxima interação ou scroll;
 * - sombra é um div com radial-gradient (nada de filter: drop-shadow);
 * - um contexto WebGL, criado uma vez; pausa fora da tela e com a aba oculta.
 */

const ALT = 1.5; // altura / largura do cartaz
const ESC = 1.12; // tamanho do cartaz no clip space
const TEX_L = 640;
const PASSO = 1000 / 30; // física a 30fps
const VOLTAS = 2; // iterações de constraint

const VERT = `attribute vec3 p, n; attribute vec2 uv; uniform vec2 gira; uniform float prop; varying vec3 vn; varying vec2 vuv;
void main(){ vuv = uv; mat2 g = mat2(gira.x, gira.y, -gira.y, gira.x); vec2 q = g * p.xy; vn = vec3(normalize(g[0]) * n.x + normalize(g[1]) * n.y, n.z);
  float w = 1. - p.z * length(gira) * .18; gl_Position = vec4(q.x / prop, q.y, -p.z * .3, w); }`;

const FRAG = `precision mediump float; uniform sampler2D img; varying vec3 vn; varying vec2 vuv;
void main(){ vec3 n = normalize(vn); if(n.z < 0.) n = -n; vec3 l = normalize(vec3(-.45, .55, .9));
  float luz = .34 + .84 * max(0., dot(n, l)), brilho = pow(max(0., dot(n, normalize(l + vec3(0, 0, 1)))), 30.) * .1 * (1. - n.z * n.z) * 4.;
  gl_FragColor = vec4(texture2D(img, vuv).rgb * min(luz, 1.04) + brilho, 1.); }`;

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
  x.strokeStyle = "rgba(253,246,236,.35)";
  x.lineWidth = 3;
  x.strokeRect(L * 0.06, L * 0.06, L * 0.88, A - L * 0.12);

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

export const PosterPano = memo(function PosterPano() {
  const caixa = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [estatico, setEstatico] = useState(false);
  const [modal, setModal] = useState(false);
  const [transformGrande, setTransformGrande] = useState("none");
  const estado = useRef({ apertaAlvo: 0, aberto: false, acordar: () => {} });
  const abrirRef = useRef<() => void>(() => {});

  // ── abrir / fechar ───────────────────────────────────────
  const abrir = () => {
    if (estado.current.aberto) return;
    estado.current.aberto = true;
    if (reduzMovimento()) {
      setModal(true);
      return;
    }
    estado.current.apertaAlvo = 1; // amassa
    estado.current.acordar();
    window.setTimeout(() => {
      // cresce até ocupar a tela (uma medida só, fora de qualquer loop)
      const r = caixa.current?.getBoundingClientRect();
      if (r) {
        const s = Math.max(window.innerWidth / r.width, window.innerHeight / r.height) * 1.15;
        const dx = window.innerWidth / 2 - (r.left + r.width / 2);
        const dy = window.innerHeight / 2 - (r.top + r.height / 2);
        setTransformGrande(`translate3d(${dx}px, ${dy}px, 0) scale(${s})`);
      }
    }, 260);
    window.setTimeout(() => setModal(true), 620);
  };
  abrirRef.current = abrir;

  const fechar = () => {
    setModal(false);
    setTransformGrande("none");
    estado.current.apertaAlvo = 0; // volta a esticar
    estado.current.acordar();
    window.setTimeout(() => {
      estado.current.aberto = false;
      canvasRef.current?.focus({ preventScroll: true });
    }, 450);
  };

  // ── WebGL + simulação (criados uma única vez) ────────────
  useEffect(() => {
    const tela = canvasRef.current;
    if (!tela) return;
    if (usarEstatico()) {
      setEstatico(true);
      return;
    }
    const gl = tela.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: true });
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
      limpar = montar(gl, prog, tela);
    });
    return () => {
      vivo = false;
      limpar();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };

    function montar(gl: WebGLRenderingContext, prog: WebGLProgram, tela: HTMLCanvasElement) {
      const mobile = ehMobile();
      const COL = mobile ? 11 : 13;
      const LIN = mobile ? 16 : 19;
      const N = COL * LIN;

      gl.useProgram(prog);
      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.clearColor(0, 0, 0, 0);
      const at = ["p", "n", "uv"].map((n) => gl.getAttribLocation(prog, n));
      const uGira = gl.getUniformLocation(prog, "gira");
      const uProp = gl.getUniformLocation(prog, "prop");
      at.forEach((a) => gl.enableVertexAttribArray(a));

      // malha
      const uvs = new Float32Array(N * 2);
      const ind: number[] = [];
      const elos: number[] = []; // [a, b, d] achatado
      const plano = new Float32Array(N * 3);
      const d = 1 / (COL - 1);
      const e = ALT / (LIN - 1);
      for (let j = 0; j < LIN; j++)
        for (let i = 0; i < COL; i++) {
          const k = j * COL + i;
          uvs[k * 2] = i / (COL - 1);
          uvs[k * 2 + 1] = j / (LIN - 1);
          plano[k * 3] = i * d - 0.5;
          plano[k * 3 + 1] = ALT / 2 - j * e;
          if (i < COL - 1) elos.push(k, k + 1, d);
          if (j < LIN - 1) elos.push(k, k + COL, e);
          if (i < COL - 2) elos.push(k, k + 2, d * 2);
          if (j < LIN - 2) elos.push(k, k + COL * 2, e * 2);
          if (i < COL - 1 && j < LIN - 1) {
            elos.push(k, k + COL + 1, Math.hypot(d, e));
            ind.push(k, k + COL, k + 1, k + 1, k + COL, k + COL + 1);
          }
        }
      const nElos = elos.length / 3;
      const elosF = new Float32Array(elos);

      const bUv = gl.createBuffer();
      const bP = gl.createBuffer();
      const bN = gl.createBuffer();
      const bI = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, bUv);
      gl.bufferData(gl.ARRAY_BUFFER, uvs, gl.STATIC_DRAW);
      gl.vertexAttribPointer(at[2], 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, bP);
      gl.bufferData(gl.ARRAY_BUFFER, N * 3 * 4, gl.DYNAMIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, bN);
      gl.bufferData(gl.ARRAY_BUFFER, N * 3 * 4, gl.DYNAMIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bI);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ind), gl.STATIC_DRAW);

      const tx = gl.createTexture();
      const carregarTextura = () => {
        gl.bindTexture(gl.TEXTURE_2D, tx);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, desenharCartaz());
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        loop?.acordar();
      };

      const p = plano.slice(); // posição atual
      const ant = plano.slice(); // posição do passo anterior (Verlet)
      const desenho = new Float32Array(N * 3); // interpolada para o render
      const nor = new Float32Array(N * 3);
      const F = 1.3;
      let aperta = 0;
      let vento = 0;
      let animo = 1; // brisa ambiente: some depois de um tempo sem interação
      let prop = 1;
      const toque = { x: 0, y: 0, vx: 0, vy: 0, ativo: false };

      function mexe(t: number) {
        // constantes da referência (60Hz) convertidas para o passo de 30Hz: forças x4 (dt²), amortecimento 0.9²
        const mola = 0.2 * (1 - aperta) ** 2;
        const fecha = 0.044 * aperta;
        const brisaAmp = 0.0036 * animo;
        let energia = 0;
        for (let k = 0; k < N; k++) {
          const a = k * 3;
          const x = plano[a];
          const y = plano[a + 1];
          const solto = (ALT / 2 - y) / ALT;
          const dobra =
            aperta > 0.001 ? Math.sin(x * 11 + F) * Math.cos(y * 8 - F * 2) + 0.6 * Math.sin((x + y) * 17 + F * 3) : 0;
          const brisa = brisaAmp * Math.sin(t * 1.3 + x * 3 + y * 2) * solto;
          let gx = (x - p[a]) * mola - p[a] * fecha;
          let gy = (y - p[a + 1]) * mola - p[a + 1] * fecha;
          let gz =
            -p[a + 2] * (mola + 0.016) +
            dobra * 0.048 * aperta +
            (brisa + vento * 0.016 * Math.sin(x * 4 + t * 2)) * solto * (1 - aperta);
          if (toque.ativo && aperta < 0.5) {
            const dx = x - toque.x;
            const dy = y - toque.y;
            const f = Math.exp(-(dx * dx + dy * dy) / 0.02);
            gz += (toque.vx * 0.6 - toque.vy * 0.4) * f * 0.06;
            gx += toque.vx * f * 0.006;
          }
          for (let c = 0; c < 3; c++) {
            const g = c === 0 ? gx : c === 1 ? gy : gz;
            const v = (p[a + c] - ant[a + c]) * 0.81;
            ant[a + c] = p[a + c];
            p[a + c] += v + g;
            energia += v < 0 ? -v : v;
          }
        }
        for (let volta = 0; volta < VOLTAS; volta++)
          for (let q = 0; q < nElos; q++) {
            const A = elosF[q * 3] * 3;
            const B = elosF[q * 3 + 1] * 3;
            const dd = elosF[q * 3 + 2];
            const x = p[B] - p[A];
            const y = p[B + 1] - p[A + 1];
            const z = p[B + 2] - p[A + 2];
            const r = Math.sqrt(x * x + y * y + z * z) || 1e-6;
            const c = ((r - dd) / r) * (r > dd ? 0.5 : 0.22);
            p[A] += x * c;
            p[A + 1] += y * c;
            p[A + 2] += z * c;
            p[B] -= x * c;
            p[B + 1] -= y * c;
            p[B + 2] -= z * c;
          }
        return energia / N;
      }

      function pinta(alfa: number, giro: number) {
        for (let k = 0; k < N * 3; k++) desenho[k] = ant[k] + (p[k] - ant[k]) * alfa;
        const g = (i: number, j: number) =>
          (Math.min(LIN - 1, Math.max(0, j)) * COL + Math.min(COL - 1, Math.max(0, i))) * 3;
        for (let j = 0; j < LIN; j++)
          for (let i = 0; i < COL; i++) {
            const ee = g(i - 1, j);
            const dd = g(i + 1, j);
            const c = g(i, j - 1);
            const b = g(i, j + 1);
            const k = (j * COL + i) * 3;
            const x1 = desenho[dd] - desenho[ee];
            const y1 = desenho[dd + 1] - desenho[ee + 1];
            const z1 = desenho[dd + 2] - desenho[ee + 2];
            const x2 = desenho[c] - desenho[b];
            const y2 = desenho[c + 1] - desenho[b + 1];
            const z2 = desenho[c + 2] - desenho[b + 2];
            nor[k] = y1 * z2 - z1 * y2;
            nor[k + 1] = z1 * x2 - x1 * z2;
            nor[k + 2] = x1 * y2 - y1 * x2;
          }
        gl!.bindBuffer(gl!.ARRAY_BUFFER, bP);
        gl!.bufferSubData(gl!.ARRAY_BUFFER, 0, desenho);
        gl!.vertexAttribPointer(at[0], 3, gl!.FLOAT, false, 0, 0);
        gl!.bindBuffer(gl!.ARRAY_BUFFER, bN);
        gl!.bufferSubData(gl!.ARRAY_BUFFER, 0, nor);
        gl!.vertexAttribPointer(at[1], 3, gl!.FLOAT, false, 0, 0);
        gl!.uniform1f(uProp, prop);
        gl!.uniform2f(uGira, Math.cos(giro) * ESC, Math.sin(giro) * ESC);
        gl!.clear(gl!.COLOR_BUFFER_BIT | gl!.DEPTH_BUFFER_BIT);
        gl!.drawElements(gl!.TRIANGLES, ind.length, gl!.UNSIGNED_SHORT, 0);
      }

      // tamanho: só no ResizeObserver
      let larguraCss = 1;
      let alturaCss = 1;
      const medir = () => {
        larguraCss = tela.clientWidth || 1;
        alturaCss = tela.clientHeight || 1;
        const dpr = dprLimitado();
        const L = Math.round(larguraCss * dpr);
        const A = Math.round(alturaCss * dpr);
        if (tela.width !== L || tela.height !== A) {
          tela.width = L;
          tela.height = A;
          gl.viewport(0, 0, L, A);
        }
        prop = L / A;
        loop?.acordar();
      };

      // ── loop: física 30fps, render 60fps, dorme quando parado ──
      let acumulado = 0;
      let anterior = 0;
      let tempoSim = 0;
      let quieto = 0;
      let ultimaInteracao = performance.now();
      let giroAtual = 0;
      let ultimoRender = 0;
      const loop = criarLoop(tela, (agora) => {
        // render no máximo a 60fps (telas de 120Hz e navegadores sem vsync não desenham à toa)
        if (agora - ultimoRender < 15) return;
        ultimoRender = agora;
        const dt = anterior ? Math.min(100, agora - anterior) : PASSO;
        anterior = agora;
        acumulado += dt;
        animo = Math.max(0, 1 - (agora - ultimaInteracao - 2500) / 1500); // brisa some ~4s depois
        let energia = 1;
        let passos = 0;
        while (acumulado >= PASSO && passos < 3) {
          vento *= 0.85;
          aperta += (estado.current.apertaAlvo - aperta) * 0.16;
          toque.vx *= 0.72;
          toque.vy *= 0.72;
          tempoSim += PASSO / 1000;
          energia = mexe(tempoSim);
          acumulado -= PASSO;
          passos++;
        }
        if (passos === 3) acumulado = 0;
        giroAtual = Math.sin(tempoSim * 0.6) * 0.015 * animo + vento * 0.01;
        if (texturaPronta) pinta(acumulado / PASSO, giroAtual);

        // dorme quando o pano parou e ninguém está mexendo
        const apertaParada = Math.abs(estado.current.apertaAlvo - aperta) < 0.002;
        if (passos > 0)
          quieto =
            energia < 0.00004 && !toque.ativo && animo === 0 && apertaParada && Math.abs(vento) < 0.01 ? quieto + 1 : 0;
        if (quieto > 6) {
          quieto = 0;
          anterior = 0;
          acumulado = 0;
          return false;
        }
      });
      const acordar = (interacao = true) => {
        if (interacao) ultimaInteracao = performance.now();
        loop.acordar();
      };
      estado.current.acordar = () => acordar(true);

      medir();
      const ro = new ResizeObserver(medir);
      ro.observe(tela);
      // textura (canvas 2D com texto + upload) numa tarefa separada, depois das fontes
      let texturaPronta = false;
      const idTextura = window.setTimeout(() => {
        void document.fonts?.ready.then(() => {
          if (!vivo) return;
          carregarTextura();
          texturaPronta = true;
        });
      }, 0);

      // ── eventos (só no canvas) ─────────────────────────────
      const paraPlano = (e: PointerEvent) => {
        const cx = (e.offsetX / larguraCss) * 2 - 1;
        const cy = 1 - (e.offsetY / alturaCss) * 2;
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
        acordar();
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
        if (inicioToque && Math.hypot(e.clientX - inicioToque.x, e.clientY - inicioToque.y) < 10) abrirRef.current();
        inicioToque = null;
        if (e.pointerType !== "mouse") sair();
      };
      const tecla = (e: KeyboardEvent) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          abrirRef.current();
        }
      };
      tela.addEventListener("pointermove", mover, { passive: true });
      tela.addEventListener("pointerleave", sair);
      tela.addEventListener("pointercancel", sair);
      tela.addEventListener("pointerdown", baixar);
      tela.addEventListener("pointerup", subir);
      tela.addEventListener("keydown", tecla);

      // scroll: vento a partir do deslocamento (listener compartilhado)
      let ultimoY = window.scrollY;
      const pararScroll = ouvirScroll((y) => {
        vento = Math.max(-3, Math.min(3, vento + (y - ultimoY) * 0.02));
        ultimoY = y;
        acordar(false);
      });

      return () => {
        pararScroll();
        loop.destruir();
        ro.disconnect();
        tela.removeEventListener("pointermove", mover);
        tela.removeEventListener("pointerleave", sair);
        tela.removeEventListener("pointercancel", sair);
        tela.removeEventListener("pointerdown", baixar);
        tela.removeEventListener("pointerup", subir);
        tela.removeEventListener("keydown", tecla);
        window.clearTimeout(idTextura);
        [bUv, bP, bN, bI].forEach((b) => gl.deleteBuffer(b));
        gl.deleteTexture(tx);
        gl.deleteProgram(prog);
      };
    }
  }, []);

  if (estatico) return <PosterEstatico />;

  const { poster } = site.localizacao;
  const crescido = transformGrande !== "none";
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
          willChange: crescido ? "transform" : undefined,
        }}
      >
        <SombraPoster oculta={crescido} />
        <canvas
          ref={canvasRef}
          tabIndex={0}
          role="button"
          aria-label={`${poster.titulo}, ${poster.linha}. ${poster.chamada}`}
          className="relative h-full w-full cursor-pointer rounded-[4px]"
          style={{ touchAction: "pan-y" }}
        />
      </div>
      {modal && <MapaModal aoFechar={fechar} />}
    </>
  );
});
