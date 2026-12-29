# Tarefa 1.0: Tipos, motor de cálculo da planilha 2026, parser CSV e storage local

## Visão geral

Implementa os tipos financeiros, as fórmulas de cálculo idênticas à planilha de 2026, o parser de CSV do Google Planilhas e a persistência local por ano.

<skills>
### Conformidade com skills

- `.agents/skills/sdd-architect/SKILL.md`
</skills>

<rules>
### Conformidade com o AGENTS.md e as rules

Leitura confirmada de `AGENTS.md` e `.agents/rules/project-rules.md`.
</rules>

<requirements>
- RF3, RF4, RF6, RF9
</requirements>

## Subtarefas

- [ ] 1.1 Criar `src/types/financeiro.ts`
- [ ] 1.2 Criar `src/lib/financeiro-calc.ts` com template 2026, fórmulas e `parseGoogleSheetCsv`
- [ ] 1.3 Criar `src/lib/financeiro-storage.ts`
- [ ] 1.4 Criar testes unitários `TU-10`, `TU-11` e `TU-12`

## Critérios de aceitação relacionados

- CA-02, CA-03, CA-05

## Testes da tarefa

### Testes de unidade

- [ ] TU-10 — `computeYearBalance` calcula receitas, despesas, invest e sobra
- [ ] TU-11 — `parseGoogleSheetCsv` converte CSV real da planilha de 2026
- [ ] TU-12 — `loadFinanceiroYear` e `saveFinanceiroYear` persistem por ano
