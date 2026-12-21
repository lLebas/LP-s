# Landing page · Dra. Beatriz Fonseca

Next.js 15 (App Router) + TypeScript + Tailwind 3 + react-hook-form + zod + pdf-lib.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # build de produção
```

**Sem nenhuma variável de ambiente o site funciona inteiro**: mostra todos os horários da regra da agenda e só registra no console o que seria enviado pro WhatsApp.

---

## O fluxo

1. **Formulário do topo (único do site)**: nome, WhatsApp, e-mail, "O que você quer cuidar?" e LGPD. Sem dia e horário.
   Todos os CTAs da página (header, cards, seções, botão flutuante) usam `useIrParaFormulario()`: 3 ondas (vinho, verde e creme) sobem, cobrem a tela, a página pula até o form e as ondas saem pelo topo; depois o form recebe foco e um pulso na borda. Os cards de procedimento já pré-selecionam o select.
2. `POST /api/lead` → valida, manda a **mensagem 1** pro WhatsApp da Dra. ("🆕 Novo lead… _Escolhendo horário agora…_"), POST opcional no `LEAD_WEBHOOK_URL`. O navegador dispara Pixel `Lead` / GA4 `generate_lead`, salva o lead no `sessionStorage` e vai para `/agendamento`.
3. `/agendamento` (noindex) oferece 2 caminhos:
   - **A (recomendado)**: ficha de pré-avaliação em etapas (uma seção por tela, barra de progresso, consentimento de saúde no fim) → dia e horário → Confirmar;
   - **B**: direto para dia e horário → Confirmar.
4. `POST /api/agendar` → confere o horário pelas regras e pelo freeBusy (ocupado → 409 e os horários recarregam), cria o evento no Google Agenda (Meet, paciente convidada; título "⭐ PRIORIDADE · Call de avaliação · Nome" quando tem ficha) e manda a **mensagem 2**, numa mensagem só:
   - com ficha: `sendMedia` com o PDF da ficha e a legenda com os dados, a call, o Meet e "Ficha preenchida ✅ prioridade";
   - sem ficha: `sendText` com os mesmos dados e "Sem ficha".
   **A ficha não é salva em lugar nenhum** (dado de saúde, LGPD): o PDF é gerado em memória e descartado.
5. Tela final: "Tudo certo! Sua conversa está marcada para…".

Falha na agenda, no WhatsApp ou no webhook **não bloqueia a paciente**: só vai pro log.
UTMs, `fbclid` e `gclid` ficam no `sessionStorage` e aparecem como "Origem" nas mensagens e no evento.

---

## Onde editar cada coisa

| O quê | Arquivo |
|---|---|
| **Todo o texto do site** (hero, seções, CTAs, FAQ, contatos, endereço, SEO, procedimentos) | `src/content/site.ts` |
| Fotos da galeria (título, legenda, foto) | `src/content/galeria.ts` |
| Depoimentos (3 vídeos, textos reais) e o bloco "O que você pode esperar" | `src/content/depoimentos.ts` |
| Texto do botão de cada procedimento (`cta`) | `site.procedimentos.itens` em `src/content/site.ts` |
| Formação e certificados (bloco do "Sobre", só aparece com itens) | `src/content/certificados.ts` |
| Mostrar o valor da avaliação ("R$ 37 · 100% abatido…") | `site.avaliacao.mostrarValor` em `src/content/site.ts` |
| Dias, horários, duração, antecedência, feriados bloqueados | `src/content/agenda.ts` |
| Perguntas da ficha e textos de `/agendamento` | `src/content/ficha.ts` |
| Mensagem 1 (lead) | `src/app/api/lead/route.ts` |
| Mensagem 2 (horário + ficha) e título do evento | `src/app/api/agendar/route.ts` |
| Layout do PDF | `src/lib/pdf.ts` |
| Cores e fontes | `tailwind.config.ts` (nada de branco: cards e inputs usam `papel` #FFFBF5) |
| Transição de ondas até o form | `src/lib/irParaFormulario.ts` |
| Efeitos (borda orgânica, colunas opostas, pôster de pano) | `src/components/efeitos/` |

### Fotos

| Arquivo | Uso | Formato sugerido |
|---|---|---|
| `faixa.jpg` | faixa com "cuidar da pele é cuidar de você" (com parallax) | horizontal, ~1920×1000 |
| `dra-beatriz.jpg` | Sobre (arco), avatar do hero e OG image | vertical 4:5, rosto no terço de cima |
| `clinica-1.jpg` … `clinica-6.jpg` | galeria (colunas no desktop, carrossel no celular) | vertical 3:4 |
| `dep-1.jpg` … | capa dos vídeos de depoimento | vertical 9:16 |
| `cert-*.jpg` (opcional) | foto do certificado, abre ampliada | qualquer |
| `og.jpg` | compartilhamento (gerada pelo `npm run og`) | 1200×630 |

- `npm run placeholders` recria as imagens provisórias que faltarem (só um degradê da paleta, sem texto). `-- --forcar` sobrescreve as provisórias; nunca mexe em `dra-beatriz.jpg` nem em `og.jpg`.

### Depoimentos

**Vídeos (3 cards):** coloque o vídeo em `public/videos/dep-1.mp4` (vertical 9:16, MP4 H.264, de preferência < 15 MB) e a capa em `public/images/dep-1.jpg`; nome e procedimento (que aparecem embaixo do card) ficam em `src/content/depoimentos.ts`. Enquanto o arquivo não existir, o card mostra só o degradê com o play (a checagem é feita no build: depois de subir os arquivos, faça um novo deploy). No desktop os 3 ficam centralizados; no celular viram carrossel com swipe. `preload="none"`, toca inline com som e controles, só um por vez.

**Textos:** `depoimentosTexto` fica vazio até existirem depoimentos **reais**, com autorização por escrito (nunca invente). Vazio, a seção mostra o bloco "O que você pode esperar" (`expectativas`, no mesmo arquivo). Com itens, mostra os depoimentos (texto, nome, procedimento).

### Certificados

Adicione itens em `src/content/certificados.ts` (`{ titulo, instituicao, ano, imagem? }`). Com a lista vazia o bloco "Formação e certificados" não aparece. Com `imagem`, o card abre a foto ampliada num modal.
- **Trocou a foto da Dra.? Rode `npm run og`** para regenerar a `og.jpg` com a foto nova.

### Efeitos

Os três rodam dentro da própria seção (nada de `position: fixed` na página), nunca bloqueiam o scroll e têm fallback estático sem WebGL, com `prefers-reduced-motion` ou em aparelho modesto (`hardwareConcurrency ≤ 4` ou `deviceMemory ≤ 4`).

- **Borda orgânica** (`BordaOrganica.tsx` + `FaixaFoto.tsx`): shader WebGL preso no topo da seção verde do Regenera, com a altura da foto + 2px; a borda sobe "comendo" a foto (progresso 0→1 entre o topo da foto entrar na tela e o topo da seção verde chegar ao topo). Abaixo da linha da borda é sempre 100% `#2E3D30`. A foto tem parallax contido (`overflow: hidden` + `contain: paint`). Fallback: onda SVG (`BordaEstatica.tsx`).
- **Colunas opostas** (`ColunasOpostas.tsx`, desktop ≥768px): colunas alternadas sobem e descem com CSS scroll-driven animation (`animation-timeline: view()`); sem suporte, rAF com lerp só no transform. No celular a galeria vira carrossel (`galeria/GaleriaCarrossel.tsx`). Clique abre a foto (`galeria/FichaFoto.tsx`): ← → ou arrastar pro lado troca, arrastar pra baixo ou Esc fecha.
- **Pôster de pano** (`PosterPano.tsx`, adaptado de `referencias/poster-de-pano.html`): cartaz de tecido (13×19 no desktop, 11×16 no celular); clique amassa, cresce e abre o mapa (`MapaModal.tsx`).

### Performance (regras do projeto)

- Efeitos pesados entram com `next/dynamic` (`ssr: false`) e só montam quando a seção chega a 1 tela de distância (`efeitos/Lazy.tsx` + `Perto.tsx`).
- Um único listener de scroll para a página (`src/lib/scroll.ts`); posições medidas só em `ResizeObserver`, nunca dentro de loop.
- rAF só com a seção na tela e a aba visível (`criarLoop` em `src/lib/efeitos.ts`); render no máximo a 60fps; nada de `setState` por frame.
- WebGL: um contexto por efeito, criado uma vez, shaders compilados em paralelo (`KHR_parallel_shader_compile`), DPR máx. 1.5 (1 no celular).
- Pôster: física a 30fps, render a 60 (interpolado), 2 iterações de constraint, e a simulação dorme quando o pano para.
- Sem `backdrop-filter`, sem `filter: drop-shadow` em canvas, sem `box-shadow` animado (sombras prontas; anima só opacity/transform).

### Ficha: tipos de pergunta

`texto`, `textarea`, `data`, `numero` (com `unidade`), `simnao` (abre o campo `detalhe` quando "Sim"), `opcoes` (escolha única), `multipla` (várias; `exclusiva: "Nenhuma"` desmarca as outras). `obrigatoria: true` vale no navegador **e** na API. As perguntas atuais são **de exemplo**.

---

## Variáveis de ambiente

Copie `.env.example` para `.env.local` (local) ou cadastre na Vercel. Todas são opcionais.

| Variável | Para quê |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | URL pública (canonical / Open Graph) |
| `EVOLUTION_API_URL`, `EVOLUTION_API_KEY`, `EVOLUTION_INSTANCE` | envio pelo WhatsApp |
| `WHATSAPP_DESTINO` | número que recebe os avisos (só dígitos, com 55) |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REFRESH_TOKEN` | Google Agenda |
| `GOOGLE_CALENDAR_ID` | agenda usada (padrão `primary`) |
| `CONVIDAR_PACIENTE` | `false` para não convidar a paciente no evento |
| `LEAD_WEBHOOK_URL` | cópia de cada lead em JSON (Make, n8n, CRM…) |
| `NEXT_PUBLIC_META_PIXEL_ID`, `NEXT_PUBLIC_GA_ID` | Meta Pixel e Google Analytics 4 |

### ⚠️ Evolution API: use um chip separado

A Evolution conecta um WhatsApp por QR Code e manda mensagens **em nome desse número**. Use **um chip separado, só para o robô**, e não o WhatsApp pessoal ou o comercial da Dra.: se o número for restringido pelo WhatsApp, o atendimento dela não para. O `WHATSAPP_DESTINO` é o número da Dra., que **recebe** os avisos.

---

## Google Agenda: passo a passo (refresh token)

Faça **logado na conta Google da Bia** (a dona da agenda).

1. **Projeto e API**: em <https://console.cloud.google.com/>, crie um projeto (ex.: "Site Dra. Beatriz") → *APIs e serviços → Biblioteca* → ative a **Google Calendar API**.
2. **Tela de consentimento OAuth**: tipo *Externo*, preencha nome do app e e-mails. Em *Público-alvo*, clique em **Publicar app** para colocar em **"Em produção"**.
   > Em modo "Teste", o refresh token **expira em 7 dias** e a agenda para de funcionar. Em produção, o Google vai mostrar o aviso "app não verificado" na autorização: clique em *Avançado → Acessar*. Como só a própria Bia autoriza, não é preciso passar pela verificação.
3. **Credencial**: *Credenciais → Criar credenciais → ID do cliente OAuth* → tipo **Aplicativo da Web**. Em *URIs de redirecionamento autorizados*, adicione exatamente:
   `https://developers.google.com/oauthplayground`
   Guarde o **Client ID** e o **Client secret**.
4. **Gerar o refresh token** no <https://developers.google.com/oauthplayground>:
   - engrenagem ⚙️ (canto superior direito) → marque **Use your own OAuth credentials** → cole Client ID e Client secret;
   - no passo 1, em *Input your own scopes*, digite `https://www.googleapis.com/auth/calendar` → **Authorize APIs** → entre com a conta da Bia e autorize;
   - passo 2 → **Exchange authorization code for tokens** → copie o **Refresh token**.
5. Cadastre `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REFRESH_TOKEN` (e, se não for a agenda principal, `GOOGLE_CALENDAR_ID`, que fica em *Configurações da agenda → Integrar agenda*).
6. Teste: abra `/api/horarios?data=AAAA-MM-DD` num dia com compromisso na agenda; o horário ocupado deve sumir.

O Meet é criado automaticamente (`conferenceDataVersion=1`, `hangoutsMeet`). Se a criação do evento falhar, a paciente segue normalmente e a mensagem de WhatsApp avisa "não foi possível criar na agenda: marcar manualmente".

---

## Testes manuais (mock do Evolution)

```bash
npm run mock:evolution   # terminal 1: mock na porta 8081
npm run dev              # terminal 2
```

`.env.local`:

```
EVOLUTION_API_URL=http://localhost:8081
EVOLUTION_API_KEY=teste
EVOLUTION_INSTANCE=bia
WHATSAPP_DESTINO=5561900000000
```

1. Abra `/?utm_source=instagram&utm_medium=cpc&utm_campaign=teste` e envie o form → no mock aparece a **mensagem 1** ("🆕 Novo lead (site)").
2. Em `/agendamento`, caminho **B** → escolha dia e horário → Confirmar → mock mostra o **sendText** com "Sem ficha".
3. Envie de novo e vá pelo caminho **A** (ficha) → mock mostra o **sendMedia** com a legenda de prioridade; o PDF fica em `.mock-evolution/ficha-nome-data.pdf`.
4. Casos: `/api/horarios?data=` de uma quarta, de `2026-12-25` e de hoje (sem horários a menos de 3h); honeypot (`"site":"x"`) responde `ok` sem enviar nada; horário fora da regra → `409`; ficha sem obrigatória ou sem `consentimentoSaude: true` → `400`.

---

## Estrutura

```
src/
  app/
    page.tsx               landing (ordem e ritmo de cores das seções + JSON-LD)
    agendamento/page.tsx   ficha em etapas + dia/horário (noindex)
    api/horarios|lead|agendar/route.ts
  components/              seções, LeadForm, BotaoAgendar, Transicao, MapaModal
    efeitos/               BordaOrganica, FaixaFoto, ColunasOpostas, PosterPano, Lazy/Perto (carregamento sob demanda)
    galeria/               GaleriaCliente, GaleriaCarrossel (celular), FichaFoto (foto aberta)
    depoimentos/           CarrosselVideos
    sobre/                 Certificados
    agendamento/           EscolhaHorario, CampoFicha
  content/                 site.ts · galeria.ts · depoimentos.ts · certificados.ts · agenda.ts · ficha.ts  ← editar aqui
  lib/
    agenda.ts              slotsDoDia, proximosDias, inicioISO/fimISO, rotuloDia, rotuloCompleto
    google.ts              OAuth (refresh token) · ocupados · criarEvento
    irParaFormulario.ts    transição de ondas até o form (useIrParaFormulario)
    efeitos.ts             loop rAF (pausa fora da tela/aba), DPR, WebGL, aparelho fraco
    scroll.ts              listener de scroll único + medição por ResizeObserver
    evolution.ts           sendText / sendMedia (só loga sem env)
    pdf.ts                 ficha em PDF (pdf-lib)
    schemas.ts             validações zod (cliente e servidor)
    tracking.ts            UTMs, sessionStorage, Pixel/GA
scripts/
  gerar-placeholders.mjs   imagens provisórias (degradê da paleta, sem texto)
  gerar-og.mjs             og.jpg a partir da foto da Dra.
  mock-evolution.mjs       mock local da Evolution API
```

Acessibilidade e movimento: todas as animações (reveal, borda orgânica, galeria, rolagem suave) respeitam `prefers-reduced-motion`.
