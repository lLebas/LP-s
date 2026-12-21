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

1. A paciente preenche o formulário do topo (ou o do final): nome, WhatsApp, e-mail, procedimento, **dia** e **horário**.
   - Os dias vêm das regras de `src/content/agenda.ts`.
   - Ao escolher o dia, o form chama `GET /api/horarios?data=AAAA-MM-DD`, que tira da lista os horários ocupados na Google Agenda.
2. `POST /api/lead`:
   - valida com zod; se o honeypot `site` vier preenchido, responde ok e ignora;
   - confere se o horário é válido pelas regras;
   - **Google Agenda**: checa o freeBusy (ocupado → 409 "Esse horário acabou de ser ocupado") e cria o evento "Call de avaliação · Nome", com Meet, a paciente como convidada e lembrete de 30 min;
   - **WhatsApp (Evolution)**: manda o resumo do pedido pro número da Dra. (`WHATSAPP_DESTINO`);
   - **Webhook** opcional (`LEAD_WEBHOOK_URL`) com o lead em JSON.
   - Falha na agenda, no WhatsApp ou no webhook **não bloqueia a paciente**: o erro vai pro log.
3. No navegador: dispara Pixel `Lead` e GA4 `generate_lead`, salva o lead no `sessionStorage` e vai para `/agendamento`.
4. `/agendamento` (noindex) confirma o pedido e oferece a **ficha de pré-avaliação** ("ganhe prioridade").
5. `POST /api/ficha`: valida as perguntas obrigatórias e o consentimento de saúde, gera um **PDF** (pdf-lib, A4) e manda como documento pro WhatsApp da Dra. Se o evento existir na agenda, anota "✅ Ficha de pré-avaliação preenchida" na descrição.
   **A ficha não é salva em lugar nenhum** (dado de saúde, LGPD): o PDF é gerado em memória e descartado.

UTMs, `fbclid` e `gclid` da URL ficam no `sessionStorage` e vão junto com o lead (aparecem como "Origem" no WhatsApp e na agenda).

---

## Onde editar cada coisa

| O quê | Arquivo |
|---|---|
| **Todo o texto do site** (hero, seções, FAQ, contatos, endereço, SEO, procedimentos) | `src/content/site.ts` |
| Mostrar o valor da avaliação ("R$ 37 · 100% abatido…") no form, banner e FAQ | `site.avaliacao.mostrarValor` em `src/content/site.ts` |
| Dias, horários, duração, antecedência, feriados bloqueados | `src/content/agenda.ts` |
| Perguntas da ficha de pré-avaliação | `src/content/ficha.ts` |
| Mensagem de WhatsApp do lead | `src/app/api/lead/route.ts` |
| Legenda do PDF / regras da ficha | `src/app/api/ficha/route.ts` |
| Layout do PDF | `src/lib/pdf.ts` |
| Cores e fontes | `tailwind.config.ts` |
| Fotos | `public/images/` (mesmos nomes; os placeholders dizem "Trocar: …") |

### Fotos

| Arquivo | Uso | Formato sugerido |
|---|---|---|
| `faixa.jpg` | faixa com "cuidar da pele é cuidar de você" | horizontal, ~1920×1000 |
| `dra-beatriz.jpg` | foto em arco na seção Sobre | vertical 4:5 |
| `clinica-1.jpg` … `clinica-6.jpg` | galeria em colunas | vertical 3:4 |
| `og.jpg` | imagem de compartilhamento (WhatsApp, Instagram etc.) | 1200×630 |

`npm run placeholders` recria os placeholders que estiverem faltando (`-- --forcar` sobrescreve todos).

### Ficha: tipos de pergunta

`texto`, `textarea`, `data`, `numero` (com `unidade`), `simnao` (abre o campo `detalhe` quando "Sim"), `opcoes` (escolha única), `multipla` (várias; `exclusiva: "Nenhuma"` desmarca as outras). `obrigatoria: true` torna a pergunta obrigatória no navegador **e** na API. As perguntas atuais são **de exemplo**: troque pelas da Dra.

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
# terminal 1: mock da Evolution na porta 8081
npm run mock:evolution
```

`.env.local`:

```
EVOLUTION_API_URL=http://localhost:8081
EVOLUTION_API_KEY=teste
EVOLUTION_INSTANCE=bia
WHATSAPP_DESTINO=5561900000000
```

```bash
# terminal 2
npm run dev
```

1. Preencha o form com `?utm_source=instagram&utm_medium=cpc&utm_campaign=teste` na URL e envie.
   No terminal do mock deve aparecer o **sendText** com nome, WhatsApp, link wa.me, e-mail, interesse, "Call: seg, 22/12 às 08h40 (20 min)", Meet (ou o aviso de marcar manualmente) e a origem.
2. Em `/agendamento`, clique em "Preencher a ficha", responda e envie.
   No mock aparece o **sendMedia** com a legenda, e o PDF fica salvo em `.mock-evolution/ficha-nome-data.pdf`. Abra e confira cabeçalho, caixa da paciente, seções, quebras de página e rodapé.
3. Casos para conferir:
   - `GET /api/horarios?data=` de uma quarta, de um dia bloqueado (`2026-12-25`) e de hoje (sem horários com menos de 3h de antecedência);
   - honeypot: `POST /api/lead` com `"site":"x"` responde `ok` e não manda nada;
   - horário fora da regra → `409`;
   - ficha sem a pergunta obrigatória → `400`; sem `consentimentoSaude: true` → `400`.

---

## Estrutura

```
src/
  app/
    page.tsx               landing (ordem das seções + JSON-LD)
    agendamento/page.tsx   confirmação + ficha (noindex)
    api/horarios|lead|ficha/route.ts
  components/              seções, LeadForm, FichaForm, efeitos
  content/                 site.ts · agenda.ts · ficha.ts  ← editar aqui
  lib/
    agenda.ts              slotsDoDia, proximosDias, inicioISO/fimISO, rotuloDia, rotuloCompleto
    google.ts              OAuth (refresh token) · ocupados · criarEvento · anotarNoEvento
    evolution.ts           sendText / sendMedia (só loga sem env)
    pdf.ts                 ficha em PDF (pdf-lib)
    schemas.ts             validações zod (cliente e servidor)
    tracking.ts            UTMs, sessionStorage, Pixel/GA
scripts/
  gerar-placeholders.mjs   imagens "Trocar: …"
  mock-evolution.mjs       mock local da Evolution API
```

Acessibilidade e movimento: todas as animações (reveal, borda orgânica, galeria, rolagem suave) respeitam `prefers-reduced-motion`.
