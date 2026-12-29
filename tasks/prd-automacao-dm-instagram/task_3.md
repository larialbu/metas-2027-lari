# Tarefa 3.0: Menu lateral abaixo de Conteúdo, interface Automação DM e testes

## Visão geral

Adicionar a frente `automacao-dm` logo abaixo de `Conteúdo` em `src/config/areas.ts` e construir a tela `AutomacaoDmWorkspace` com abas **Automações**, **Caixa de entrada** e **Conexão & Webhook**, seguindo o padrão visual `metas.laricode`.

<skills>
### Conformidade com skills
- `impeccable`
- `sdd-architect`
</skills>

<rules>
### Conformidade com o AGENTS.md e as rules
- Preservar acessibilidade, responsividade e cobertura de testes com Vitest + React Testing Library.
</rules>

<requirements>
- RF1, RF2, RF3, RF4, RF5
</requirements>

## Subtarefas

- [ ] 3.1 Adicionar `automacao-dm` abaixo de `criar-conteudo-grana` em `src/config/areas.ts` e ícone `send` em `src/components/AreaIcon.tsx`
- [ ] 3.2 Criar `src/components/automacao-dm/AutomacaoDmWorkspace.tsx` e registrar em `src/app/areas/[slug]/page.tsx`
- [ ] 3.3 Criar testes de integração em `src/components/automacao-dm/AutomacaoDmWorkspace.test.tsx`

## Critérios de aceitação relacionados
- CA-01, CA-02, CA-03, CA-04

## Testes da tarefa
- [ ] TI-02 — Criação de automação, filtro, toggle Ao Vivo/Pausada e simulação de DM na Caixa de entrada
