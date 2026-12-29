# Tarefa 2.0: Formulário e modal de conteúdos do dia

## Visão geral

Implementa o formulário controlado de criação/edição de conteúdo (`ContentItemForm`) com validação de título obrigatório, seleção múltipla de plataformas, status e textos de apoio, além do modal acessível do dia (`DayContentModal`).

<skills>
### Conformidade com skills

- `.agents/skills/sdd-architect/SKILL.md`: execução incremental orientada por tarefa.
</skills>

<rules>
### Conformidade com o AGENTS.md e as rules

Leitura confirmada de `AGENTS.md` e `.agents/rules/project-rules.md`. Componentes acessíveis (`role="dialog"`, `aria-modal="true"`, labels associados e fechamento por `Esc`).
</rules>

<requirements>
- RF5, RF6, RF7, RF8
</requirements>

## Subtarefas

- [ ] 2.1 Criar `src/components/content-calendar/ContentItemForm.tsx` com validação de título, multi-seleção de plataformas, status, data, descrição e textos de apoio
- [ ] 2.2 Criar `src/components/content-calendar/DayContentModal.tsx` listando múltiplos itens do dia, alternando entre lista e formulário e permitindo exclusão
- [ ] 2.3 Escrever testes unitários para `ContentItemForm`

## Detalhes de implementação

Consulte `tasks/prd-calendario-conteudo/techspec.md`, seção **Arquitetura do sistema > Visão dos componentes**.

## Critérios de aceitação relacionados

- CA-03
- CA-04
- CA-05
- CA-06
- CA-07

## Testes da tarefa

### Testes de unidade (se aplicável)

- [ ] TU-05 — `ContentItemForm` valida título obrigatório

## Arquivos relevantes

- `src/components/content-calendar/ContentItemForm.tsx`
- `src/components/content-calendar/ContentItemForm.test.tsx`
- `src/components/content-calendar/DayContentModal.tsx`
