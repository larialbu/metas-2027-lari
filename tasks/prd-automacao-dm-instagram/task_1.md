# Tarefa 1.0: Domínio, storage local/Google Sheets e motor de matching de palavras-chave

## Visão geral

Definir os tipos (`DmAutomationRule`, `DmLogEntry`), persistência em `localStorage`, função pura de correspondência de comentário → regra ativa (`findMatchingRule`) e integração com a aba `Automacoes_DM` do Google Sheets.

<skills>
### Conformidade com skills
- `sdd-architect`
</skills>

<rules>
### Conformidade com o AGENTS.md e as rules
- Seguir TypeScript estrito, `vitest` para testes unitários e manter segredos fora de arquivos rastreados.
</rules>

<requirements>
- RF2, RF3, RF4
</requirements>

## Subtarefas

- [ ] 1.1 Criar `src/types/automacao-dm.ts`
- [ ] 1.2 Criar `src/lib/automacao-dm-storage.ts` com CRUD, `findMatchingRule`, `simulateDmTrigger` e seed inicial
- [ ] 1.3 Adicionar `Automacoes_DM` em `ALL_SHEET_TABS` de `src/lib/google-sheets-server.ts`

## Critérios de aceitação relacionados
- CA-02, CA-03, CA-04

## Testes da tarefa
- [ ] TU-01 — Matching de palavra-chave case-insensitive e modo `any`
- [ ] TU-02 — CRUD de automação e registro de simulação
