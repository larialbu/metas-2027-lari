# Tarefa 2.0: Campo de Valor (R$) no formulário e modo somente leitura no modal do dia

## Visão geral

Adiciona o campo opcional **Valor (R$)** no `ContentItemForm` e adapta o `DayContentModal` para exibir o valor formatado em Real e respeitar o modo somente leitura quando o mês estiver encerrado.

<skills>
### Conformidade com skills

- `.agents/skills/sdd-architect/SKILL.md`
</skills>

<rules>
### Conformidade com o AGENTS.md e as rules

Leitura confirmada de `AGENTS.md` e `.agents/rules/project-rules.md`.
</rules>

<requirements>
- RF1, RF2, RF7
</requirements>

## Subtarefas

- [ ] 2.1 Atualizar `ContentItemForm.tsx` com input opcional de **Valor (R$)**
- [ ] 2.2 Atualizar `DayContentModal.tsx` para exibir valor formatado e bloquear criação/edição/exclusão quando `isMonthClosed` for `true`
- [ ] 2.3 Atualizar `ContentItemForm.test.tsx` com `TU-09`

## Detalhes de implementação

Consulte `tasks/prd-encerrar-mes-conteudo/techspec.md`, seção **Arquitetura do sistema > Visão dos componentes**.

## Critérios de aceitação relacionados

- CA-01, CA-05

## Testes da tarefa

### Testes de unidade

- [ ] TU-09 — `ContentItemForm` aceita valor opcional em `R$`

## Arquivos relevantes

- `src/components/content-calendar/ContentItemForm.tsx`
- `src/components/content-calendar/ContentItemForm.test.tsx`
- `src/components/content-calendar/DayContentModal.tsx`
