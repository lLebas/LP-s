// Gera public/images/og.jpg (1200x630) a partir da foto da Dra. (public/images/dra-beatriz.jpg).
// Rode de novo sempre que trocar a foto:  npm run og
import path from "node:path";
import sharp from "sharp";

const pasta = path.resolve("public/images");
const L = 1200;
const A = 630;
const FOTO_L = 470;

const foto = await sharp(path.join(pasta, "dra-beatriz.jpg"))
  .resize(FOTO_L, A, { fit: "cover", position: "north" })
  .toBuffer();

const texto = `<svg xmlns="http://www.w3.org/2000/svg" width="${L}" height="${A}">
  <rect width="100%" height="100%" fill="#6B1F2E"/>
  <rect x="${FOTO_L}" y="0" width="${L - FOTO_L}" height="${A}" fill="#6B1F2E"/>
  <text x="${FOTO_L + 70}" y="200" font-family="Georgia, serif" font-size="30" fill="#E9B8BC" letter-spacing="3">CRBM-DF 18601 · ASA SUL, BRASÍLIA</text>
  <text x="${FOTO_L + 70}" y="290" font-family="Georgia, serif" font-weight="bold" font-size="66" fill="#FDF6EC">Dra. Beatriz Fonseca</text>
  <text x="${FOTO_L + 70}" y="345" font-family="Arial, sans-serif" font-size="30" fill="#FDF6EC" fill-opacity=".85">Biomédica Esteta</text>
  <text x="${FOTO_L + 70}" y="450" font-family="Georgia, serif" font-style="italic" font-size="46" fill="#FDF6EC">Pele saudável, resultado natural.</text>
  <rect x="${FOTO_L}" y="0" width="6" height="${A}" fill="#E9B8BC"/>
</svg>`;

await sharp(Buffer.from(texto))
  .composite([{ input: foto, left: 0, top: 0 }])
  .jpeg({ quality: 84, mozjpeg: true })
  .toFile(path.join(pasta, "og.jpg"));
console.log("gerada: public/images/og.jpg");
