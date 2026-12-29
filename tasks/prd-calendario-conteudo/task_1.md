# Tarefa 1.0: Tipos de domínio, utilitários de calendário e persistência local

## Visão geral

Implementa a base de tipos (`ContentItem`, `ContentStatus`, `ContentPlatform`), as funções puras de geração/navegação da grade mensal e a camada de persistência em `localStorage`.

<skills>
### Conformidade com skills

- `.agents/skills/sdd-architect/SKILL.md`: execução incremental orientada por tarefa.
</skills>

<rules>
### Conformidade com o AGENTS.md e as rules

Leitura confirmada de `AGENTS.md` e `.agents/rules/project-rules.md`. Mudanças focadas, tipagem estrita e testes unitários em Vitest antes de avançar.
</rules>

<requirements>
- RF3, RF7, RF9, RF10
</requirements>

## Subtarefas

- [ ] 1.1 Criar `src/types/content-calendar.ts` com `ContentStatus`, `CONTENT_PLATFORMS`, `ContentItem`, `ContentItemInput` e `CalendarDayCell`
- [ ] 1.2 Criar `src/lib/calendar-utils.ts` com `getMonthGrid`, `formatIsoDate`, `formatMonthYearLabel` e `shiftMonth`
- [ ] 1.3 Criar `src/lib/content-calendar-storage.ts` com `loadContentItems`, `saveContentItems`, `upsertContentItem`, `deleteContentItem` e `groupItemsByDate`
- [ ] 1.4 Escrever testes unitários para `calendar-utils` e `content-calendar-storage`

## Detalhes de implementação

Consulte `tasks/prd-calendario-conteudo/techspec.md`, seções **Design de implementação > Principais interfaces** e **Modelos de dados**.

## Critérios de aceitação relacionados

- CA-02
- CA-04
- CA-05
- CA-06

## Testes da tarefa

### Testes de unidade (se aplicável)

- [ ] TU-01 — `getMonthGrid` gera 35 ou 42 células alinhadas Domingo–Sábado
- [ ] TU-02 — `shiftMonth` navega corretamente entre anos (dez ↔ jan)
- [ ] TU-03 — `loadContentItems` trata ausência/JSON inválido sem erro
- [ ] TU-04 — `upsertContentItem` e `deleteContentItem` persistem no storage

## Arquivos relevantes

- `src/types/content-calendar.ts`
- `src/lib/calendar-utils.ts`
- `src/lib/calendar-utils.test.ts`
- `src/lib/content-calendar-storage.ts`
- `src/lib/content-calendar-storage.test.ts`
