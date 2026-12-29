# Especificação técnica

## Resumo

A aba **Financeiro** (`/financeiro`) reproduz exatamente a lógica matricial e as fórmulas da planilha de 2026 da usuária: 5 grupos financeiros (**Receitas**, **Despesas Fixas**, **Financiamento e Parcelas**, **Cartões de Crédito** e **Investimentos**) distribuídos pelos 12 meses do ano (`Jan` a `Dez`), com cálculo automático de subtotais por grupo, **Total Anual** por linha e **Balanço Total** mensal e anual (`Total em Receitas`, `Total em Despesas`, `Total em Investimentos` e `Sobra do Mês`).

Os dados de cada ano (`2024`, `2025`, `2026`, `2027`) ficam editáveis diretamente na interface e persistidos localmente (`localStorage`), permitindo que a usuária preencha tudo pelo aplicativo enquanto decide a persistência definitiva (banco de dados ou planilha única multi-abas). Para `2024–2026`, um Route Handler (`GET /api/financeiro/sheet?year=...`) permite puxar/sincronizar os dados das planilhas do Google Planilhas via exportação CSV sempre que estiverem acessíveis.

## Arquitetura do sistema

### Visão dos componentes

- **`src/components/Sidebar.tsx`** (modificado): adiciona o link próprio **Financeiro** (`/financeiro`) com ícone `Wallet`, separado visualmente da lista das 10 áreas de 2027.
- **`src/app/financeiro/page.tsx`** (novo): página da rota `/financeiro` renderizando `FinanceiroWorkspace`.
- **`src/types/financeiro.ts`** (novo): define `FinanceiroYear` (`2024 | 2025 | 2026 | 2027`), `FinanceiroGroupKey` (`receitas | despesas_fixas | financiamento | cartoes | investimentos`), `FinanceiroRow`, `FinanceiroYearData` e `FinanceiroBalance`.
- **`src/lib/financeiro-calc.ts`** (novo): motor de cálculo puro que replica a planilha de 2026 — calcula `sumRowAnnual`, `sumGroupByMonth`, `computeYearBalance` (`Total em Receitas`, `Total em Despesas`, `Total em Investimentos`, `Sobra do Mês`), além do template padrão de linhas baseado na planilha de 2026 e parser de CSV (`parseGoogleSheetCsv`).
- **`src/lib/financeiro-storage.ts`** (novo): persistência local por ano (`metas2027:financeiro:v1`) com fallback para o template padrão de categorias de 2026.
- **`src/app/api/financeiro/sheet/route.ts`** (novo): Route Handler `GET` que busca o CSV público da planilha do ano (`2024`, `2025` ou `2026`), converte para `FinanceiroRow[]` usando `parseGoogleSheetCsv` e retorna erro amigável `403`/`502` quando a planilha for privada ou inacessível.
- **`src/components/financeiro/FinanceiroWorkspace.tsx`** (novo): workspace completo com seletor de ano (`2024`–`2027`), cards de resumo anual/mensal, botão **"Atualizar da planilha"** para `2024–2026`, selo de armazenamento local temporário em `2027`, edição inline das células, adição/remoção de linhas por grupo e seção de **Balanço Total**.

## Design de implementação

### Principais interfaces

```
financeiro-calc
  parseBrlNumber(raw: string) -> number
  sumRowAnnual(row: FinanceiroRow) -> number
  sumGroupByMonth(rows: FinanceiroRow[], group: FinanceiroGroupKey) -> number[]
  computeYearBalance(rows: FinanceiroRow[]) -> FinanceiroBalance
  parseGoogleSheetCsv(csvText: string) -> FinanceiroRow[]

financeiro-storage
  loadFinanceiroYear(year: FinanceiroYear) -> FinanceiroYearData
  saveFinanceiroYear(year: FinanceiroYear, data: FinanceiroYearData) -> void
```

### Modelos de dados

#### `FinanceiroRow` — linha da matriz anual (12 meses)

| Campo    | Tipo                 | Obrigatório | Descrição                                                     |
| -------- | -------------------- | ----------- | ------------------------------------------------------------- |
| `id`     | `string`             | sim         | Identificador único da linha                                  |
| `group`  | `FinanceiroGroupKey` | sim         | Grupo (`receitas`, `despesas_fixas`, `financiamento`, `cartoes`, `investimentos`) |
| `label`  | `string`             | sim         | Nome da categoria/conta (ex.: `💵 Salário`, `🏠 Aluguel`)    |
| `months` | `number[]`           | sim         | Array fixo de 12 posições (`0` = Jan ... `11` = Dez)          |

#### `FinanceiroBalance` — balanço calculado automático

| Campo               | Tipo       | Obrigatório | Fórmula                                                       |
| ------------------- | ---------- | ----------- | ------------------------------------------------------------- |
| `receitasByMonth`   | `number[]` | sim         | Soma das linhas de `receitas` em cada mês                     |
| `fixasByMonth`      | `number[]` | sim         | Soma das linhas de `despesas_fixas` em cada mês               |
| `dividasByMonth`    | `number[]` | sim         | Soma das linhas de `financiamento` em cada mês                |
| `cartoesByMonth`    | `number[]` | sim         | Soma das linhas de `cartoes` em cada mês                      |
| `despesasByMonth`   | `number[]` | sim         | `fixasByMonth[m] + dividasByMonth[m] + cartoesByMonth[m]`     |
| `investByMonth`     | `number[]` | sim         | Soma das linhas de `investimentos` em cada mês                |
| `sobraByMonth`      | `number[]` | sim         | `receitasByMonth[m] - despesasByMonth[m] - investByMonth[m]`  |

### Endpoints da API

#### `GET /api/financeiro/sheet?year=2026`

Busca e converte a planilha do Google Planilhas do ano informado (`2024`, `2025` ou `2026`).

**Respostas**
- `200`: `{ year, rows: FinanceiroRow[], syncedAt: string }`
- `400`: `{ error: "Ano inválido para sincronização." }`
- `403`: `{ error: "Planilha privada ou sem permissão de leitura pública." }`
- `502`: `{ error: "Não foi possível consultar a planilha no momento." }`

## Abordagem de testes

### Testes de unidade

| ID    | Nome do caso de teste                                              | Critérios | Resultado esperado                                                   |
| ----- | ------------------------------------------------------------------ | --------- | -------------------------------------------------------------------- |
| TU-10 | `computeYearBalance` calcula receitas, despesas, invest e sobra    | CA-02     | Fórmulas batem exatamente com a lógica da planilha de 2026           |
| TU-11 | `parseGoogleSheetCsv` converte CSV real da planilha de 2026        | CA-03     | Extrai grupos, linhas e valores `R$` em 12 meses corretamente        |
| TU-12 | `loadFinanceiroYear` e `saveFinanceiroYear` persistem por ano      | CA-05     | Salva e recupera linhas por ano sem misturar anos distintos          |

### Testes de integração

| ID    | Nome do caso de teste                                              | Critérios | Resultado esperado                                                   |
| ----- | ------------------------------------------------------------------ | --------- | -------------------------------------------------------------------- |
| TI-05 | `FinanceiroWorkspace` edita célula, adiciona linha e recalcula     | CA-02, CA-05 | Alterar valor atualiza subtotal do grupo, total anual e Sobra do Mês |
| TI-06 | `Sidebar` exibe link Financeiro separado das 10 áreas              | CA-01     | Link `/financeiro` visível e navegável                              |

### Testes E2E

| ID     | Nome do caso de teste                                              | Critérios | Resultado esperado                                                   |
| ------ | ------------------------------------------------------------------ | --------- | -------------------------------------------------------------------- |
| E2E-06 | Navegar para Financeiro, alternar anos e editar valor em 2027      | CA-01, CA-02, CA-05 | Recalcula balanço e persiste após `page.reload()`           |

## Sequenciamento do desenvolvimento

1. Tipos, motor de cálculo, parser CSV e storage (`financeiro.ts`, `financeiro-calc.ts`, `financeiro-storage.ts`) + testes unitários.
2. Route Handler `/api/financeiro/sheet/route.ts`.
3. `FinanceiroWorkspace.tsx`, página `/financeiro` e link na `Sidebar.tsx` + testes de integração.
4. Teste E2E e validação final (`npm run test`, `npm run lint`, `npm run build`).

## Considerações técnicas

- **Conformidade com `AGENTS.md` e rules:** leitura confirmada de `AGENTS.md` e `.agents/rules/project-rules.md`; nenhuma credencial secreta é armazenada no código.
- **Compatibilidade futura:** cada `FinanceiroRow` tem `group`, `label` e `months[12]`, mapeando diretamente tanto para linhas da planilha quanto para tabela relacional no futuro.
