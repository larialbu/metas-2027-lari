# Tarefa 4.0: Tela de Visão Geral 2027 e rotas das abas (`/areas/[slug]`)

## Visão geral

Implementar a página inicial **Visão Geral 2027** (`OverviewGrid` em `src/app/page.tsx`) com atalhos em cards para as 10 frentes, a página dinâmica de cada aba (`AreaPlaceholderView` em `src/app/areas/[slug]/page.tsx`) e o fallback `not-found.tsx`, acompanhados dos testes `TU-03` e `TI-02`.

<skills>
### Conformidade com skills

- `.agents/skills/sdd-architect/SKILL.md`: Seguir os contratos de UI e rotas da TechSpec.
</skills>

<rules>
### Conformidade com o AGENTS.md e as rules

- Leitura confirmada de `AGENTS.md` e `.agents/rules/project-rules.md`.
- Garantir acesso direto sem tela de login e sem dados sensíveis.
</rules>

<requirements>
- RF1: Exibir a tela **Visão Geral 2027** na rota `/` sem exigir autenticação.
- RF2: Exibir resumo introdutório e cards clicáveis para todas as 10 abas.
- RF5: Garantir navegação por URL `/areas/[slug]` compatível com histórico do navegador.
- RF6: Exibir título, ícone, resumo da meta e área placeholder delimitada em cada aba.
</requirements>

## Subtarefas

- [x] 4.1 Implementar `src/components/OverviewGrid.tsx` e integrá-lo em `src/app/page.tsx`.
- [x] 4.2 Implementar `src/components/AreaPlaceholderView.tsx` com cabeçalho da área, resumo e bloco placeholder.
- [x] 4.3 Implementar `src/app/areas/[slug]/page.tsx` usando `getAreaBySlug` e `notFound()` para slugs inválidos, além de `src/app/not-found.tsx`.
- [x] 4.4 Escrever e executar os testes `TU-03` e `TI-02`.

## Detalhes de implementação

Consulte as seções **Arquitetura do sistema (Visão dos componentes)** e **Principais decisões** em `tasks/prd-metas-2027-estrutura-inicial/techspec.md`.

## Critérios de aceitação relacionados

- CA-01
- CA-03
- CA-04

## Testes da tarefa

### Testes de unidade (se aplicável)

- [x] TU-03 — `AreaPlaceholderView` exibe título, resumo e placeholder

### Testes de integração (se aplicável)

- [x] TI-02 — `OverviewGrid` renderiza 10 cards com links para suas rotas

### Testes E2E (se aplicável)

- Não aplicável nesta tarefa (coberto na Tarefa 5.0).

## Arquivos relevantes

- `src/components/OverviewGrid.tsx`
- `src/components/OverviewGrid.test.tsx`
- `src/components/AreaPlaceholderView.tsx`
- `src/components/AreaPlaceholderView.test.tsx`
- `src/app/page.tsx`
- `src/app/areas/[slug]/page.tsx`
- `src/app/not-found.tsx`
