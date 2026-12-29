# Especificação técnica

## Resumo

A funcionalidade de **Calendário de Conteúdo** substitui o placeholder da rota `/areas/criar-conteudo-grana` por um workspace interativo de planejamento mensal de postagens. A arquitetura adota componentes Client-Side em Next.js (App Router) com estado local sincronizado com uma camada de repositório baseada em `localStorage`, mantendo o modelo de dados plano e tabular para viabilizar uma futura integração com a Google Sheets API sem alterar os componentes de UI.

A interface segue a identidade visual minimalista do aplicativo existente (`#191919`, `#6b6b6b`, `#e6e6e4`, `#f7f7f5` e ícones `lucide-react`), estruturada em módulos coesos: utilitários puros de calendário, camada de persistência desacoplada, grade mensal responsiva e modal acessível de gerenciamento diário de conteúdos.

## Arquitetura do sistema

### Visão dos componentes

- **`src/app/areas/[slug]/page.tsx`** (modificado): Server Component que resolve a área pelo `slug`. Quando `slug === "criar-conteudo-grana"`, renderiza `ContentAreaWorkspace`; para as demais áreas, mantém `AreaPlaceholderView`.
- **`src/types/content-calendar.ts`** (novo): Define os tipos de domínio (`ContentStatus`, `ContentPlatform`, `ContentItem`, `ContentItemInput`) e constantes de plataformas e status.
- **`src/lib/calendar-utils.ts`** (novo): Funções puras para geração da grade mensal (Domingo a Sábado, 35 ou 42 células), formatação ISO (`YYYY-MM-DD`), navegação entre meses e rótulos em `pt-BR`.
- **`src/lib/content-calendar-storage.ts`** (novo): Camada de persistência local (`loadContentItems`, `saveContentItems`, `upsertContentItem`, `deleteContentItem`, `groupItemsByDate`) sobre `localStorage`, com tratamento seguro de SSR e JSON corrompido.
- **`src/components/content-calendar/ContentAreaWorkspace.tsx`** (novo): Shell da área **Criar conteúdo + grana** com cabeçalho da área, barra de sub-abas (com **Calendário** ativo e estrutura extensível para futuras frentes) e renderização do `ContentCalendarView`.
- **`src/components/content-calendar/ContentCalendarView.tsx`** (novo): Orquestra mês/ano exibido, carregamento inicial do `localStorage`, ações CRUD em memória + persistência e abertura/fechamento do modal do dia.
- **`src/components/content-calendar/DayCell.tsx`** (novo): Célula interativa da grade mensal exibindo o número do dia, destaque do dia atual e prévia dos conteúdos/status.
- **`src/components/content-calendar/DayContentModal.tsx`** (novo): Modal (`role="dialog"`, `aria-modal="true"`) que lista os conteúdos da data selecionada e alterna entre visualização/lista e criação/edição via `ContentItemForm`.
- **`src/components/content-calendar/ContentItemForm.tsx`** (novo): Formulário validado para título, data, status, plataformas (multi-seleção), descrição e textos de apoio.

Fluxo de dados:
1. `AreaPage` carrega metadados da área (`getAreaBySlug`) e entrega para `ContentAreaWorkspace`.
2. `ContentCalendarView` monta no cliente, lê `ContentItem[]` via `loadContentItems()` e agrupa por `date` (`YYYY-MM-DD`).
3. Ao clicar em um `DayCell`, `selectedDate` é definido e `DayContentModal` abre com os itens daquela data.
4. Ao salvar ou excluir no `DayContentModal`, `ContentCalendarView` atualiza o estado e persiste via `upsertContentItem` / `deleteContentItem`, refletindo imediatamente na grade.

## Design de implementação

### Principais interfaces

```
calendar-utils
  getMonthGrid(year: number, month: number) -> CalendarDayCell[]
  formatIsoDate(date: Date) -> string
  formatMonthYearLabel(year: number, month: number) -> string
  shiftMonth(year: number, month: number, delta: number) -> { year: number; month: number }

content-calendar-storage
  loadContentItems() -> ContentItem[]
  upsertContentItem(items: ContentItem[], input: ContentItemInput, existingId?: string) -> ContentItem[]
  deleteContentItem(items: ContentItem[], id: string) -> ContentItem[]
  groupItemsByDate(items: ContentItem[]) -> Record<string, ContentItem[]>
```

### Modelos de dados

Todos os registros são planos e serializáveis em JSON, permitindo mapeamento 1:1 para linhas de uma planilha em etapa futura.

#### `ContentItem` — item de conteúdo planejado

| Campo            | Tipo            | Obrigatório | Descrição                                                                 |
| ---------------- | --------------- | ----------- | ------------------------------------------------------------------------- |
| `id`             | `string`        | sim         | Identificador único (UUID v4 ou fallback determinístico)                  |
| `date`           | `string`        | sim         | Data planejada no formato `YYYY-MM-DD`                                    |
| `title`          | `string`        | sim         | Título ou tema principal do conteúdo                                      |
| `description`    | `string`        | sim         | Resumo do conteúdo (string vazia `""` quando não preenchido)              |
| `supportingText` | `string`        | sim         | Textos de apoio: roteiro, legenda, hashtags ou links (`""` se vazio)      |
| `platforms`      | `string[]`      | sim         | Lista de canais onde será postado (ex.: `["Instagram", "TikTok"]`)        |
| `status`         | `ContentStatus` | sim         | `"pendente"` \| `"em_andamento"` \| `"postado"`                           |
| `createdAt`      | `string`        | sim         | Timestamp ISO 8601 da criação                                             |
| `updatedAt`      | `string`        | sim         | Timestamp ISO 8601 da última atualização                                  |

```text
{
  "id": "a3f1c2d4-5678-4abc-9def-0123456789ab",
  "date": "2027-01-15",
  "title": "Reels sobre metas de 2027",
  "description": "Mostrar como organizei minhas 10 áreas do ano.",
  "supportingText": "Hook: 3 passos para sair do papel...\nLegenda: ...",
  "platforms": ["Instagram (Reels / Carrossel / Stories)", "TikTok"],
  "status": "em_andamento",
  "createdAt": "2026-12-22T15:00:00.000Z",
  "updatedAt": "2026-12-22T15:00:00.000Z"
}
```

#### `CalendarDayCell` — célula calculada da grade mensal

| Campo            | Tipo      | Obrigatório | Descrição                                         |
| ---------------- | --------- | ----------- | ------------------------------------------------- |
| `isoDate`        | `string`  | sim         | Data no formato `YYYY-MM-DD`                      |
| `dayNumber`      | `number`  | sim         | Dia do mês (1 a 31)                               |
| `isCurrentMonth` | `boolean` | sim         | `true` se pertence ao mês atualmente exibido      |
| `isToday`        | `boolean` | sim         | `true` se corresponde à data atual do dispositivo |

> **Degradação / fallback de armazenamento:** Caso `localStorage` contenha JSON inválido ou esteja indisponível, `loadContentItems()` captura a exceção e retorna `[]` sem interromper a renderização do calendário.

### Endpoints da API (se aplicável)

Não aplicável nesta etapa. Toda a persistência ocorre localmente no navegador (`localStorage`), sem chamadas HTTP ou API routes.

## Pontos de integração

Não aplicável nesta etapa. A integração com Google Planilhas fica desacoplada para fase posterior, aproveitando o formato plano de `ContentItem`.

## Abordagem de testes

### Testes de unidade

| ID    | Nome do caso de teste                                       | Critérios de aceitação | Resultado esperado                                                                 |
| ----- | ----------------------------------------------------------- | ---------------------- | ---------------------------------------------------------------------------------- |
| TU-01 | `getMonthGrid` gera 35 ou 42 células alinhadas Domingo–Sáb  | CA-02                  | Grade começa no domingo da primeira semana e termina no sábado da última semana    |
| TU-02 | `shiftMonth` navega corretamente entre anos (dez ↔ jan)     | CA-02                  | Avançar dezembro incrementa o ano; voltar janeiro decrementa o ano                 |
| TU-03 | `loadContentItems` trata ausência/JSON inválido sem erro    | CA-06                  | Retorna `[]` sem lançar exceção                                                    |
| TU-04 | `upsertContentItem` e `deleteContentItem` persistem no storage | CA-04, CA-05, CA-06 | Cria múltiplos itens na mesma data, atualiza por `id` e remove corretamente        |
| TU-05 | `ContentItemForm` valida título obrigatório                 | CA-07                  | Impede submit com título vazio/espaços e exibe mensagem de erro acessível          |

### Testes de integração

| ID    | Nome do caso de teste                                            | Critérios de aceitação | Resultado esperado                                                              |
| ----- | ---------------------------------------------------------------- | ---------------------- | ------------------------------------------------------------------------------- |
| TI-01 | `ContentAreaWorkspace` renderiza calendário na área              | CA-01                  | Exibe cabeçalho da área, aba Calendário ativa e grade mensal                    |
| TI-02 | Fluxo completo no `ContentCalendarView` + `DayContentModal`      | CA-03, CA-04, CA-05    | Clicar no dia abre modal, cria 2 conteúdos no mesmo dia e exibe ambos na célula |
| TI-03 | Edição, alteração de status e exclusão atualizam grade e storage | CA-06                  | Editar status/título ou excluir reflete na grade e no `localStorage`            |

### Testes E2E

| ID     | Nome do caso de teste                                            | Critérios de aceitação | Resultado esperado                                                              |
| ------ | ---------------------------------------------------------------- | ---------------------- | ------------------------------------------------------------------------------- |
| E2E-04 | Acessar Conteúdo + grana, criar conteúdos e persistir após reload | CA-01 a CA-07         | Navega para `/areas/criar-conteudo-grana`, cria/edita conteúdo e mantém após `page.reload()` |

## Sequenciamento do desenvolvimento

### Ordem de construção

1. **Tipos e utilitários (`content-calendar.ts`, `calendar-utils.ts`, `content-calendar-storage.ts`)**: base sem dependências de UI, testável imediatamente com Vitest.
2. **Formulário e Modal (`ContentItemForm.tsx`, `DayContentModal.tsx`)**: isolamento da criação, edição, exclusão e validação acessível.
3. **Grade e Workspace (`DayCell.tsx`, `ContentCalendarView.tsx`, `ContentAreaWorkspace.tsx`)**: composição do calendário mensal, navegação entre meses e conexão com o modal.
4. **Roteamento (`src/app/areas/[slug]/page.tsx`)**: conectar `criar-conteudo-grana` ao novo workspace preservando as demais 9 áreas intactas.
5. **Testes (Vitest + RTL + Playwright)** e validação de `npm run lint && npm run build`.

### Dependências técnicas

- Nenhuma dependência externa nova necessária; utiliza apenas pacotes já instalados (`next`, `react`, `lucide-react`, `tailwindcss`).

## Monitoramento e observabilidade

Não aplicável para persistência exclusivamente client-side nesta etapa. Erros de leitura/gravação no `localStorage` (como quota excedida) devem ser tratados silenciosamente sem crash de renderização, mantendo feedback visual caso a gravação falhe.

## Considerações técnicas

### Principais decisões

- **Armazenamento em array plano (`ContentItem[]`) no `localStorage`:** facilita filtragem por mês, reagendamento de data (alterando apenas o campo `date`) e futura exportação/sincronização linha-a-linha com Google Planilhas.
- **Estado gerenciado em `ContentCalendarView` sem biblioteca externa de calendário:** evita dependências pesadas, garante controle total do layout responsivo e da acessibilidade, e mantém o bundle enxuto.
- **Sub-abas na área `criar-conteudo-grana`:** implementa a navegação de abas preparada para futuras frentes (*Ideias*, *Grana*) sem poluir a tela atual.

### Riscos conhecidos

- **Hidratação SSR vs `localStorage`:** o `localStorage` só existe no navegador; carregar os itens dentro de `useEffect` (após montagem) evita mismatch de hidratação no Next.js.
- **Dias com muitos conteúdos no layout mensal:** exibir mais de 2–3 chips por célula pode esticar a altura da linha; mitigar limitando a exibição inline na célula a 2 itens + indicador `+N mais`, exibindo todos ao abrir o modal.

### Conformidade com o AGENTS.md e as rules

Leitura confirmada de `AGENTS.md` e de `.agents/rules/project-rules.md`. A especificação respeita:
- Fluxo SDD (`prd.md` → `techspec.md` → `tasks.md` antes de implementar).
- Alterações pequenas e focadas, preservando comentários/docstrings existentes.
- Verificação via `npm run test`, `npm run test:e2e`, `npm run lint && npm run build`.

### Conformidade com skills

- `.agents/skills/sdd-architect/SKILL.md`: fluxo SDD seguido na sequência `criar_prd` → `criar_techspec` → `criar_tasks`.

### Arquivos relevantes e dependentes

- `src/app/areas/[slug]/page.tsx` (modificado)
- `src/config/areas.ts` (referência de metadados da área)
- `src/components/AppShell.tsx` (container `max-w-4xl` onde o calendário será renderizado)
- `src/types/content-calendar.ts` (novo)
- `src/lib/calendar-utils.ts` (novo)
- `src/lib/content-calendar-storage.ts` (novo)
- `src/components/content-calendar/ContentAreaWorkspace.tsx` (novo)
- `src/components/content-calendar/ContentCalendarView.tsx` (novo)
- `src/components/content-calendar/DayCell.tsx` (novo)
- `src/components/content-calendar/DayContentModal.tsx` (novo)
- `src/components/content-calendar/ContentItemForm.tsx` (novo)
- `e2e/navigation.spec.ts` ou `e2e/content-calendar.spec.ts` (novo teste E2E)
