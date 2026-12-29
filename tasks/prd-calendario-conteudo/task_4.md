# Tarefa 4.0: Testes E2E e validação final de qualidade

## Visão geral

Adiciona teste E2E com Playwright cobrindo navegação, criação/edição de conteúdo no popup do calendário e persistência após recarregamento, além de validar toda a suíte de testes, lint e build.

<skills>
### Conformidade com skills

- `.agents/skills/sdd-architect/SKILL.md`: validação final da entrega.
</skills>

<rules>
### Conformidade com o AGENTS.md e as rules

Leitura confirmada de `AGENTS.md` e `.agents/rules/project-rules.md`. Executar `npm run test`, `npm run test:e2e`, e `npm run lint && npm run build`.
</rules>

<requirements>
- CA-01 a CA-07
</requirements>

## Subtarefas

- [ ] 4.1 Criar `e2e/content-calendar.spec.ts` cobrindo o fluxo completo no navegador
- [ ] 4.2 Atualizar `tasks.md` e `task_*.md` marcando todas as entregas concluídas
- [ ] 4.3 Executar `npm run test`, `npm run test:e2e` e `npm run lint && npm run build`

## Detalhes de implementação

Consulte `tasks/prd-calendario-conteudo/techspec.md`, seção **Abordagem de testes > Testes E2E**.

## Critérios de aceitação relacionados

- CA-01
- CA-02
- CA-03
- CA-04
- CA-05
- CA-06
- CA-07

## Testes da tarefa

### Testes E2E (se aplicável)

- [ ] E2E-04 — Acessar Conteúdo + grana, criar conteúdos e persistir após reload

## Arquivos relevantes

- `e2e/content-calendar.spec.ts`
- `tasks/prd-calendario-conteudo/tasks.md`
