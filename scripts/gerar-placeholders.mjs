// Gera imagens provisórias em public/images: só um degradê suave da paleta, sem texto nem borda.
// Uso: npm run placeholders            (não sobrescreve imagens existentes)
//      npm run placeholders -- --forcar (sobrescreve só as provisórias desta lista)
// A foto da Dra. (dra-beatriz.jpg) e a og.jpg nunca são geradas aqui (use npm run og).
import { existsSync, mkdirSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const pasta = path.resolve("public/images");
mkdirSync(pasta, { recursive: true });
const forcar = process.argv.includes("--forcar");

const imagens = [
  { nome: "faixa.jpg", w: 1920, h: 1000, cores: ["#8A9A7E", "#4E5F4F", "#2E3D30"] },
  { nome: "clinica-1.jpg", w: 600, h: 800, cores: ["#B76E79", "#6B1F2E", "#4A1420"] },
  { nome: "clinica-2.jpg", w: 600, h: 800, cores: ["#D9A58C", "#A65A3E", "#6B1F2E"] },
  { nome: "clinica-3.jpg", w: 600, h: 800, cores: ["#E9D9C8", "#C9A48E", "#8E3A47"] },
  { nome: "clinica-4.jpg", w: 600, h: 800, cores: ["#9AA88E", "#5C6E57", "#2E3D30"] },
  { nome: "clinica-5.jpg", w: 600, h: 800, cores: ["#F0CDD0", "#E9B8BC", "#8E3A47"] },
  { nome: "clinica-6.jpg", w: 600, h: 800, cores: ["#C9A48E", "#8E5A48", "#4A1420"] },
];

for (const img of imagens) {
  const destino = path.join(pasta, img.nome);
  if (existsSync(destino) && !forcar) {
    console.log("já existe, mantido:", img.nome);
    continue;
  }
  const [a, b, c] = img.cores;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${img.w}" height="${img.h}">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="0.6" y2="1">
      <stop offset="0" stop-color="${a}"/><stop offset="0.55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/>
    </linearGradient>
    <radialGradient id="luz" cx="0.25" cy="0.2" r="0.7">
      <stop offset="0" stop-color="#FDF6EC" stop-opacity="0.22"/><stop offset="1" stop-color="#FDF6EC" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="100%" height="100%" fill="url(#g)"/>
  <rect width="100%" height="100%" fill="url(#luz)"/>
</svg>`;
  await sharp(Buffer.from(svg)).jpeg({ quality: 80, mozjpeg: true }).toFile(destino);
  console.log("gerada:", img.nome);
}
