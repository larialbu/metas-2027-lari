# Tarefa 3.0: Grade mensal, workspace da área e integração na rota

## Visão geral

Implementa a célula do dia (`DayCell`), a grade mensal interativa (`ContentCalendarView`), o workspace da área (`ContentAreaWorkspace`) e conecta a rota `/areas/criar-conteudo-grana` preservando as demais áreas.

<skills>
### Conformidade com skills

- `.agents/skills/sdd-architect/SKILL.md`: execução incremental orientada por tarefa.
</skills>

<rules>
### Conformidade com o AGENTS.md e as rules

Leitura confirmada de `AGENTS.md` e `.agents/rules/project-rules.md`. Preservar o comportamento existente de `AreaPlaceholderView` para as outras 9 áreas.
</rules>

<requirements>
- RF1, RF2, RF3, RF4, RF5, RF9
</requirements>

## Subtarefas

- [ ] 3.1 Criar `src/components/content-calendar/DayCell.tsx` exibindo dia, destaque de hoje, chips de conteúdo e contador `+N`
- [ ] 3.2 Criar `src/components/content-calendar/ContentCalendarView.tsx` com navegação de meses, botão "Hoje", carregamento do `localStorage` e integração com `DayContentModal`
- [ ] 3.3 Criar `src/components/content-calendar/ContentAreaWorkspace.tsx` com cabeçalho da área e sub-aba **Calendário** ativa
- [ ] 3.4 Atualizar `src/app/areas/[slug]/page.tsx` para renderizar `ContentAreaWorkspace` quando `slug === "criar-conteudo-grana"`
- [ ] 3.5 Escrever testes de integração em React Testing Library

## Detalhes de implementação

Consulte `tasks/prd-calendario-conteudo/techspec.md`, seção **Arquitetura do sistema > Visão dos componentes**.

## Critérios de aceitação relacionados

- CA-01
- CA-02
- CA-03
- CA-04
- CA-05
- CA-06

## Testes da tarefa

### Testes de integração (se aplicável)

- [ ] TI-01 — `ContentAreaWorkspace` renderiza calendário na área
- [ ] TI-02 — Fluxo completo no `ContentCalendarView` + `DayContentModal`
- [ ] TI-03 — Edição, alteração de status e exclusão atualizam grade e storage

## Arquivos relevantes

- `src/components/content-calendar/DayCell.tsx`
- `src/components/content-calendar/ContentCalendarView.tsx`
- `src/components/content-calendar/ContentCalendarView.test.tsx`
- `src/components/content-calendar/ContentAreaWorkspace.tsx`
- `src/app/areas/[slug]/page.tsx`
