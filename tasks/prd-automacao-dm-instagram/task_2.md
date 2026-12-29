# Tarefa 2.0: Rotas de Webhook Meta (`/api/instagram/webhook`) e status de conexão

## Visão geral

Implementar os endpoints de verificação (`GET`) e recebimento de comentários (`POST`) da Meta Graph API para envio automático de DMs, além de `/api/instagram/dm-status` e liberação do webhook no `middleware.ts`.

<skills>
### Conformidade com skills
- `sdd-architect`
</skills>

<rules>
### Conformidade com o AGENTS.md e as rules
- Ler `META_VERIFY_TOKEN`, `META_APP_SECRET`, `INSTAGRAM_ACCESS_TOKEN` e `INSTAGRAM_IG_USER_ID` apenas via `process.env`.
</rules>

<requirements>
- RF5
</requirements>

## Subtarefas

- [ ] 2.1 Criar `src/app/api/instagram/webhook/route.ts` (`GET` verificação + `POST` processamento de comentário e envio via Graph API)
- [ ] 2.2 Criar `src/app/api/instagram/dm-status/route.ts`
- [ ] 2.3 Liberar `/api/instagram/webhook` no `src/middleware.ts`

## Critérios de aceitação relacionados
- CA-05

## Testes da tarefa
- [ ] TI-01 — `GET /api/instagram/webhook` valida `hub.verify_token` (200 vs 403)
