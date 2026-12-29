# Tarefa 1.0: Modelos, utilitários financeiros/mês e persistência de fechamentos

## Visão geral

Estende `ContentItem` com `value`, adiciona `MonthlyClosureRecord` e implementa funções puras de cálculo de resumo mensal, migração de pendentes para o próximo mês e persistência de fechamentos no `localStorage`.

<skills>
### Conformidade com skills

- `.agents/skills/sdd-architect/SKILL.md`
</skills>

<rules>
### Conformidade com o AGENTS.md e as rules

Leitura confirmada de `AGENTS.md` e `.agents/rules/project-rules.md`.
</rules>

<requirements>
- RF1, RF4, RF5, RF9
</requirements>

## Subtarefas

- [ ] 1.1 Atualizar `src/types/content-calendar.ts` com `value`, `MonthSummary` e `MonthlyClosureRecord`
- [ ] 1.2 Adicionar `formatMonthKey`, `getFirstDayOfNextMonthIso` e `formatCurrencyBrl` em `src/lib/calendar-utils.ts`
- [ ] 1.3 Adicionar `computeMonthSummary`, `moveUnfinishedItemsToNextMonth`, `loadMonthClosures`, `closeMonthRecord` e `reopenMonthRecord` em `src/lib/content-calendar-storage.ts`
- [ ] 1.4 Adicionar testes unitários `TU-06`, `TU-07` e `TU-08`

## Detalhes de implementação

Consulte `tasks/prd-encerrar-mes-conteudo/techspec.md`, seções **Design de implementação** e **Modelos de dados**.

## Critérios de aceitação relacionados

- CA-02, CA-03, CA-04, CA-06

## Testes da tarefa

### Testes de unidade

- [ ] TU-06 — `computeMonthSummary` calcula contagens por status e soma de valores
- [ ] TU-07 — `moveUnfinishedItemsToNextMonth` move apenas pendentes/em andamento
- [ ] TU-08 — `closeMonthRecord` e `reopenMonthRecord` persistem fechamentos

## Arquivos relevantes

- `src/types/content-calendar.ts`
- `src/lib/calendar-utils.ts`
- `src/lib/content-calendar-storage.ts`
- `src/lib/content-calendar-storage.test.ts`
