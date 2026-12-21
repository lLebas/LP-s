// Gera as imagens placeholder em public/images com o texto "Trocar: ...".
// Uso: npm run placeholders   (não sobrescreve imagens existentes; use --forcar para sobrescrever)
import { existsSync, mkdirSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const pasta = path.resolve("public/images");
mkdirSync(pasta, { recursive: true });
const forcar = process.argv.includes("--forcar");

const imagens = [
  { nome: "faixa.jpg", w: 1920, h: 1000, fundo: ["#6E7D62", "#2E3D30"], texto: "faixa (foto ambiente, horizontal)" },
  { nome: "dra-beatriz.jpg", w: 900, h: 1125, fundo: ["#E9B8BC", "#A65A3E"], texto: "foto da Dra. Beatriz (vertical 4:5)" },
  { nome: "clinica-1.jpg", w: 600, h: 800, fundo: ["#8E3A47", "#4A1420"], texto: "clínica 1 (vertical 3:4)" },
  { nome: "clinica-2.jpg", w: 600, h: 800, fundo: ["#A65A3E", "#6B1F2E"], texto: "clínica 2 (vertical 3:4)" },
  { nome: "clinica-3.jpg", w: 600, h: 800, fundo: ["#C9A48E", "#6B1F2E"], texto: "clínica 3 (vertical 3:4)" },
  { nome: "clinica-4.jpg", w: 600, h: 800, fundo: ["#6E7D62", "#2E3D30"], texto: "clínica 4 (vertical 3:4)" },
  { nome: "clinica-5.jpg", w: 600, h: 800, fundo: ["#E9B8BC", "#8E3A47"], texto: "clínica 5 (vertical 3:4)" },
  { nome: "clinica-6.jpg", w: 600, h: 800, fundo: ["#B98A6E", "#4A1420"], texto: "clínica 6 (vertical 3:4)" },
  { nome: "og.jpg", w: 1200, h: 630, fundo: ["#6B1F2E", "#4A1420"], texto: "imagem de compartilhamento (1200x630)" },
];

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

for (const img of imagens) {
  const destino = path.join(pasta, img.nome);
  if (existsSync(destino) && !forcar) {
    console.log("já existe, mantido:", img.nome);
    continue;
  }
  const tamanho = Math.round(Math.min(img.w, img.h) / 16);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${img.w}" height="${img.h}">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="${img.fundo[0]}"/><stop offset="1" stop-color="${img.fundo[1]}"/>
  </linearGradient></defs>
  <rect width="100%" height="100%" fill="url(#g)"/>
  <rect x="${tamanho}" y="${tamanho}" width="${img.w - tamanho * 2}" height="${img.h - tamanho * 2}" fill="none" stroke="#FDF6EC" stroke-opacity="0.35" stroke-width="2" stroke-dasharray="10 8"/>
  <text x="50%" y="47%" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="${tamanho * 1.4}" fill="#FDF6EC">Trocar:</text>
  <text x="50%" y="56%" text-anchor="middle" font-family="Arial, sans-serif" font-size="${tamanho * 0.62}" fill="#FDF6EC" fill-opacity="0.9">${esc(img.texto)}</text>
  <text x="50%" y="${img.h - tamanho * 1.6}" text-anchor="middle" font-family="Arial, sans-serif" font-size="${tamanho * 0.45}" fill="#FDF6EC" fill-opacity="0.7">public/images/${img.nome} · ${img.w}x${img.h}</text>
</svg>`;
  await sharp(Buffer.from(svg)).jpeg({ quality: 78, mozjpeg: true }).toFile(destino);
  console.log("gerada:", img.nome);
}
