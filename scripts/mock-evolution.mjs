// Mock local da Evolution API para testes manuais.
//
//   npm run mock:evolution            (porta 8081)
//
// No .env.local:
//   EVOLUTION_API_URL=http://localhost:8081
//   EVOLUTION_API_KEY=teste
//   EVOLUTION_INSTANCE=bia
//   WHATSAPP_DESTINO=5561900000000
//
// Imprime o texto de cada sendText e salva o PDF de cada sendMedia em .mock-evolution/
import http from "node:http";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const PORTA = Number(process.env.PORTA || 8081);
const pasta = path.resolve(".mock-evolution");
mkdirSync(pasta, { recursive: true });

const servidor = http.createServer((req, res) => {
  let corpo = "";
  req.on("data", (c) => (corpo += c));
  req.on("end", () => {
    const hora = new Date().toLocaleTimeString("pt-BR");
    const m = /^\/message\/(sendText|sendMedia)\/([^/]+)$/.exec(req.url ?? "");
    if (req.method !== "POST" || !m) {
      res.writeHead(404, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ erro: "rota não encontrada", url: req.url }));
      return;
    }

    let json;
    try {
      json = JSON.parse(corpo);
    } catch {
      res.writeHead(400).end("json inválido");
      return;
    }

    console.log(`\n━━━━ ${hora} · ${m[1]} · instância "${decodeURIComponent(m[2])}" · apikey "${req.headers.apikey ?? "(vazia)"}"`);
    console.log(`para: ${json.number}`);

    if (m[1] === "sendText") {
      console.log("─── texto ───────────────────────────────────");
      console.log(json.text);
    } else {
      const arquivo = path.join(pasta, json.fileName || `arquivo-${Date.now()}.pdf`);
      const bytes = Buffer.from(json.media ?? "", "base64");
      writeFileSync(arquivo, bytes);
      console.log(`mediatype: ${json.mediatype} · mimetype: ${json.mimetype} · fileName: ${json.fileName}`);
      console.log(`PDF salvo: ${arquivo} (${bytes.length} bytes, começa com "${bytes.subarray(0, 5).toString()}")`);
      console.log("─── legenda ─────────────────────────────────");
      console.log(json.caption);
    }

    res.writeHead(201, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ key: { id: `MOCK${Date.now()}` }, status: "PENDING" }));
  });
});

servidor.listen(PORTA, () => console.log(`Mock Evolution em http://localhost:${PORTA}  (PDFs em ${pasta})`));
