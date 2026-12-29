# Especificação Técnica (TechSpec) — Automação DM (Instagram)

## Visão Geral Arquitetural

A feature adiciona a frente **Automação DM** (`/areas/automacao-dm`), posicionada imediatamente abaixo de **Conteúdo** no menu lateral (`src/config/areas.ts`), com três camadas integradas:

1. **Domínio & Persistência (`src/types/automacao-dm.ts`, `src/lib/automacao-dm-storage.ts`):**
   - Gerencia regras de automação (`DmAutomationRule`) e histórico de disparos/mensagens (`DmLogEntry`) em `localStorage` (`metas2027:automacao-dm:v1`) com sincronização em segundo plano para a aba `Automacoes_DM` do Google Sheets (`scheduleTabSync`).
2. **Backend / Webhook Meta Graph API (`src/app/api/instagram/webhook/route.ts` & `src/app/api/instagram/dm-status/route.ts`):**
   - `GET /api/instagram/webhook`: responde ao desafio de verificação da Meta (`hub.mode=subscribe`, `hub.verify_token === process.env.META_VERIFY_TOKEN`, retornando `hub.challenge` em texto puro `200`, ou `403` se inválido).
   - `POST /api/instagram/webhook`: valida assinatura opcional (`X-Hub-Signature-256` quando `META_APP_SECRET` estiver presente), extrai eventos de comentário (`entry[].changes[]` onde `field === "comments"`), busca regras ativas (`status === "ao_vivo"`) na aba `Automacoes_DM` da planilha master, verifica match de palavra-chave (ou modo qualquer comentário) e envia DM privada via Instagram Graph API (`POST https://graph.facebook.com/v21.0/${igUserId}/messages` com `recipient: { comment_id }` e texto + botão de link).
   - `GET /api/instagram/dm-status`: retorna status booleano da configuração Meta (`configured`, `hasToken`, `hasVerifyToken`, `hasIgUserId`) sem vazar segredos.
   - **Middleware (`src/middleware.ts`):** libera `/api/instagram/webhook` da exigência de cookie de sessão para que a Meta consiga chamar o webhook externamente.
3. **Interface (`src/components/automacao-dm/AutomacaoDmWorkspace.tsx`):**
   - Segue o padrão `metas.laricode` (`#faf8f4`, `#141923`, `#2455ff`, `Bricolage Grotesque`, `Manrope`, `JetBrains Mono`, botões `rounded-full`).
   - Três abas: **Automações** (busca, filtros por gatilho/status, tabela/cards estilo Reachlee com toggle Ao Vivo/Pausada, modal de criação/edição e botão de simular), **Caixa de entrada** (lista de disparos/conversas com detalhe da mensagem e link) e **Conexão & Webhook** (status das variáveis na Vercel, URL do webhook copiável, passo a passo Meta for Developers e simulador de comentário).

## Contratos de Dados

### `DmAutomationRule`
- `id`: `string`
- `name`: `string`
- `triggerType`: `"comment_post_reel" | "story_reply"`
- `matchMode`: `"keywords" | "any"`
- `keywords`: `string[]`
- `postScope`: `"all" | "specific"`
- `postUrlOrId`: `string`
- `dmMessage`: `string`
- `buttonLabel`: `string`
- `buttonUrl`: `string`
- `status`: `"ao_vivo" | "pausada"`
- `executions`: `number`
- `ctrPercent`: `number`
- `createdAt`: `string`
- `updatedAt`: `string`

### `DmLogEntry`
- `id`: `string`
- `ruleId`: `string`
- `ruleName`: `string`
- `username`: `string`
- `commentText`: `string`
- `sentMessage`: `string`
- `buttonUrl`: `string`
- `mode`: `"meta_api" | "simulacao"`
- `deliveryStatus`: `"enviado" | "erro"`
- `createdAt`: `string`

## Pontos de Integração e Segurança

- Variáveis de ambiente utilizadas apenas no servidor: `META_VERIFY_TOKEN`, `META_APP_SECRET`, `INSTAGRAM_ACCESS_TOKEN`, `INSTAGRAM_IG_USER_ID`.
- Nunca expor tokens ou segredos em respostas HTTP ou componentes client.
- Testes unitários e de integração cobrindo matching de palavras-chave, CRUD de automações, simulação de disparo e verificação do endpoint `/api/instagram/webhook`.
