# Especificação técnica

## Resumo

A funcionalidade **Encerrar o mês** estende o Calendário de Conteúdo (`/areas/criar-conteudo-grana`) com três capacidades integradas: (1) campo opcional de valor monetário (`value`) em cada `ContentItem`, (2) fluxo de fechamento mensal via `CloseMonthModal` com cálculo automático de resumo e migração opcional de itens não concluídos para o mês seguinte, e (3) persistência de registros de fechamento (`MonthlyClosureRecord`) no `localStorage`, colocando o mês encerrado em modo somente leitura com opção de reabertura.

Toda a lógica de cálculo e transição de estado permanece em funções puras testáveis, mantendo retrocompatibilidade com itens já salvos no navegador sem o campo `value`.

## Arquitetura do sistema

### Visão dos componentes

- **`src/types/content-calendar.ts`** (modificado): adiciona `value?: number | null` em `ContentItem` e define `MonthSummary` e `MonthlyClosureRecord`.
- **`src/lib/calendar-utils.ts`** (modificado): adiciona `formatMonthKey`, `getFirstDayOfNextMonthIso` e `formatCurrencyBrl`.
- **`src/lib/content-calendar-storage.ts`** (modificado): adiciona `computeMonthSummary`, `moveUnfinishedItemsToNextMonth`, `loadMonthClosures`, `closeMonthRecord` e `reopenMonthRecord`, além de aceitar `value` opcional em `isValidContentItem` e `upsertContentItem`.
- **`src/components/content-calendar/ContentItemForm.tsx`** (modificado): adiciona o campo opcional **Valor (R$)** com validação de número não negativo.
- **`src/components/content-calendar/DayContentModal.tsx`** (modificado): exibe badge de valor em `R$` quando `item.value > 0` e respeita a prop `isMonthClosed` ocultando ações de criação, edição e exclusão no modo somente leitura.
- **`src/components/content-calendar/CloseMonthModal.tsx`** (novo): modal acessível (`role="dialog"`, `aria-modal="true"`) para conferência do resumo mensal, escolha de destino dos itens `Pendente`/`Em andamento`, anotações de fechamento e confirmação.
- **`src/components/content-calendar/ContentCalendarView.tsx`** (modificado): gerencia estado de `closures`, exibe botão **"Encerrar o mês"** quando aberto ou banner **"Mês encerrado"** com botão **"Reabrir mês"** quando fechado, e integra `CloseMonthModal`.

## Design de implementação

### Principais interfaces

```
calendar-utils
  formatMonthKey(year: number, month: number) -> string
  getFirstDayOfNextMonthIso(year: number, month: number) -> string
  formatCurrencyBrl(value: number) -> string

content-calendar-storage
  computeMonthSummary(items: ContentItem[], monthKey: string) -> MonthSummary
  moveUnfinishedItemsToNextMonth(items: ContentItem[], monthKey: string, nextFirstDayIso: string) -> { nextItems: ContentItem[]; movedCount: number }
  loadMonthClosures() -> Record<string, MonthlyClosureRecord>
  closeMonthRecord(closures: Record<string, MonthlyClosureRecord>, record: MonthlyClosureRecord) -> Record<string, MonthlyClosureRecord>
  reopenMonthRecord(closures: Record<string, MonthlyClosureRecord>, monthKey: string) -> Record<string, MonthlyClosureRecord>
```

### Modelos de dados

#### `ContentItem` (extensão)

| Campo   | Tipo             | Obrigatório | Descrição                                               |
| ------- | ---------------- | ----------- | ------------------------------------------------------- |
| `value` | `number \| null` | não         | Valor financeiro (R$) associado ao conteúdo/projeto     |

#### `MonthlyClosureRecord` — registro de mês encerrado

| Campo              | Tipo           | Obrigatório | Descrição                                              |
| ------------------ | -------------- | ----------- | ------------------------------------------------------ |
| `monthKey`         | `string`       | sim         | Chave `YYYY-MM` do mês encerrado                       |
| `closedAt`         | `string`       | sim         | Timestamp ISO 8601 do encerramento                     |
| `notes`            | `string`       | sim         | Anotações opcionais de fechamento (`""` se vazio)      |
| `movedPendingCount`| `number`       | sim         | Quantidade de itens movidos para o próximo mês         |
| `summary`          | `MonthSummary` | sim         | Contadores por status e somas financeiras do fechamento|

```text
{
  "monthKey": "2027-01",
  "closedAt": "2027-01-31T22:00:00.000Z",
  "notes": "Bom mês de Reels e 2 publis fechadas.",
  "movedPendingCount": 1,
  "summary": {
    "totalItems": 5,
    "postedCount": 4,
    "inProgressCount": 0,
    "pendingCount": 0,
    "totalValue": 1500,
    "postedValue": 1500
  }
}
```

### Endpoints da API (se aplicável)

Não aplicável nesta etapa (persistência exclusivamente local no `localStorage`).

## Pontos de integração

Não aplicável nesta etapa.

## Abordagem de testes

### Testes de unidade

| ID    | Nome do caso de teste                                                   | Critérios de aceitação | Resultado esperado                                                              |
| ----- | ----------------------------------------------------------------------- | ---------------------- | ------------------------------------------------------------------------------- |
| TU-06 | `computeMonthSummary` calcula contagens por status e soma de valores    | CA-02                  | Retorna totais exatos de `postado`, `em_andamento`, `pendente` e soma em `R$`   |
| TU-07 | `moveUnfinishedItemsToNextMonth` move apenas pendentes/em andamento     | CA-03                  | Atualiza `date` para `YYYY-MM-01` do mês seguinte preservando os `postado`      |
| TU-08 | `closeMonthRecord` e `reopenMonthRecord` persistem fechamentos          | CA-04, CA-06           | Salva e remove registro `YYYY-MM` no `localStorage` sem afetar itens existentes |
| TU-09 | `ContentItemForm` aceita valor opcional em `R$`                         | CA-01                  | Envia `value` numérico ou `null` quando vazio                                   |

### Testes de integração

| ID    | Nome do caso de teste                                                   | Critérios de aceitação | Resultado esperado                                                              |
| ----- | ----------------------------------------------------------------------- | ---------------------- | ------------------------------------------------------------------------------- |
| TI-04 | Encerrar mês com migração de pendentes, modo somente leitura e reabertura | CA-02 a CA-06         | Move pendentes, exibe banner de mês encerrado, bloqueia edição e reabre ao clicar |

### Testes E2E

| ID     | Nome do caso de teste                                                  | Critérios de aceitação | Resultado esperado                                                              |
| ------ | ---------------------------------------------------------------------- | ---------------------- | ------------------------------------------------------------------------------- |
| E2E-05 | Cadastrar conteúdo com valor, encerrar mês, validar bloqueio e reabrir | CA-01 a CA-06          | Fluxo completo no navegador persiste após `page.reload()`                       |

## Sequenciamento do desenvolvimento

### Ordem de construção

1. Tipos, utilitários e persistência (`content-calendar.ts`, `calendar-utils.ts`, `content-calendar-storage.ts`) + testes unitários.
2. Formulário com campo **Valor (R$)** e `DayContentModal` com modo somente leitura.
3. `CloseMonthModal` e integração completa no `ContentCalendarView` + testes de integração.
4. Teste E2E (`e2e/content-calendar.spec.ts`) e validação de lint, testes e build.

### Dependências técnicas

Nenhuma dependência nova.

## Monitoramento e observabilidade

Não aplicável nesta etapa (client-side local).

## Considerações técnicas

### Principais decisões

- **Chave separada no `localStorage` (`metas2027:month-closures:v1`):** mantém o array de `ContentItem` limpo e tabular, enquanto os fechamentos mensais ficam em uma tabela/coleção própria pronta para virar uma aba separada no Google Planilhas no futuro.
- **Retrocompatibilidade:** `isValidContentItem` aceita `value` ausente (`undefined`), `null` ou `number`, garantindo que dados já salvos continuem válidos.

### Riscos conhecidos

- **Mudança de ano no encerramento de dezembro:** `getFirstDayOfNextMonthIso(2026, 11)` deve gerar `"2027-01-01"` reutilizando `shiftMonth`.

### Conformidade com o AGENTS.md e as rules

Leitura confirmada de `AGENTS.md` e `.agents/rules/project-rules.md`.

### Conformidade com skills

- `.agents/skills/sdd-architect/SKILL.md`: fluxo `criar_prd` → `criar_techspec` → `criar_tasks` → implementação.

### Arquivos relevantes e dependentes

- `src/types/content-calendar.ts`
- `src/lib/calendar-utils.ts`
- `src/lib/content-calendar-storage.ts`
- `src/components/content-calendar/ContentItemForm.tsx`
- `src/components/content-calendar/DayContentModal.tsx`
- `src/components/content-calendar/CloseMonthModal.tsx` (novo)
- `src/components/content-calendar/ContentCalendarView.tsx`
- `e2e/content-calendar.spec.ts`
