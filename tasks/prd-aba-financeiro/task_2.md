# Tarefa 2.0: Endpoint de leitura das planilhas (`GET /api/financeiro/sheet`)

## Visão geral

Cria o Route Handler que consulta a planilha do ano (`2024`, `2025` ou `2026`) no Google Planilhas e retorna as linhas normalizadas ou erro amigável quando a planilha for privada.

<skills>
### Conformidade com skills

- `.agents/skills/sdd-architect/SKILL.md`
</skills>

<rules>
### Conformidade com o AGENTS.md e as rules

Leitura confirmada de `AGENTS.md` e `.agents/rules/project-rules.md`.
</rules>

<requirements>
- RF6, RF7, RF8
</requirements>

## Subtarefas

- [ ] 2.1 Criar `src/app/api/financeiro/sheet/route.ts`
- [ ] 2.2 Tratar respostas de login HTML do Google como `403` com mensagem clara

## Critérios de aceitação relacionados

- CA-03, CA-04
