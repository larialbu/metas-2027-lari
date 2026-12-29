# Tarefa 3.0: Interface `FinanceiroWorkspace`, página `/financeiro`, link na `Sidebar` e testes

## Visão geral

Implementa a interface matricial completa (meses Jan–Dez + Total Anual + Balanço Total automático + edição inline + adição/remoção de categorias), conecta a rota `/financeiro` e adiciona o link na `Sidebar`.

<skills>
### Conformidade com skills

- `.agents/skills/sdd-architect/SKILL.md`
</skills>

<rules>
### Conformidade com o AGENTS.md e as rules

Leitura confirmada de `AGENTS.md` e `.agents/rules/project-rules.md`.
</rules>

<requirements>
- RF1, RF2, RF3, RF4, RF5, RF7, RF8, RF9, RF10
</requirements>

## Subtarefas

- [ ] 3.1 Criar `src/components/financeiro/FinanceiroWorkspace.tsx`
- [ ] 3.2 Criar `src/app/financeiro/page.tsx`
- [ ] 3.3 Atualizar `src/components/Sidebar.tsx` com o item **Financeiro**
- [ ] 3.4 Criar `FinanceiroWorkspace.test.tsx` (`TI-05`, `TI-06`) e `e2e/financeiro.spec.ts` (`E2E-06`)
- [ ] 3.5 Executar `npm run test`, `npm run lint` e `npm run build`

## Critérios de aceitação relacionados

- CA-01, CA-02, CA-03, CA-04, CA-05

## Testes da tarefa

### Testes de integração

- [ ] TI-05 — `FinanceiroWorkspace` edita célula, adiciona linha e recalcula
- [ ] TI-06 — `Sidebar` exibe link Financeiro separado das 10 áreas

### Testes E2E

- [ ] E2E-06 — Navegar para Financeiro, alternar anos e editar valor em 2027
