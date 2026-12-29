# Tarefa 3.0: Modal de encerramento do mês, integração no calendário e validação E2E

## Visão geral

Cria o `CloseMonthModal`, integra o botão **"Encerrar o mês"**, banner **"Mês encerrado"** e botão **"Reabrir mês"** no `ContentCalendarView`, e adiciona testes de integração e E2E.

<skills>
### Conformidade com skills

- `.agents/skills/sdd-architect/SKILL.md`
</skills>

<rules>
### Conformidade com o AGENTS.md e as rules

Leitura confirmada de `AGENTS.md` e `.agents/rules/project-rules.md`.
</rules>

<requirements>
- RF3, RF4, RF5, RF6, RF7, RF8, RF9
</requirements>

## Subtarefas

- [ ] 3.1 Criar `src/components/content-calendar/CloseMonthModal.tsx`
- [ ] 3.2 Integrar fechamento, reabertura e modo somente leitura em `src/components/content-calendar/ContentCalendarView.tsx`
- [ ] 3.3 Adicionar teste de integração `TI-04` em `ContentCalendarView.test.tsx` e `E2E-05` em `e2e/content-calendar.spec.ts`
- [ ] 3.4 Executar `npm run test`, `npm run test:e2e`, `npm run lint && npm run build`

## Detalhes de implementação

Consulte `tasks/prd-encerrar-mes-conteudo/techspec.md`.

## Critérios de aceitação relacionados

- CA-02, CA-03, CA-04, CA-05, CA-06

## Testes da tarefa

### Testes de integração

- [ ] TI-04 — Encerrar mês com migração de pendentes, modo somente leitura e reabertura

### Testes E2E

- [ ] E2E-05 — Cadastrar conteúdo com valor, encerrar mês, validar bloqueio e reabrir

## Arquivos relevantes

- `src/components/content-calendar/CloseMonthModal.tsx`
- `src/components/content-calendar/ContentCalendarView.tsx`
- `src/components/content-calendar/ContentCalendarView.test.tsx`
- `e2e/content-calendar.spec.ts`
