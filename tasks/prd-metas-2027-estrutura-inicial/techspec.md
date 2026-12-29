# Especificação técnica

## Resumo

A estrutura inicial do **Metas 2027** será implementada como uma aplicação web **Next.js (App Router) + TypeScript + Tailwind CSS**, utilizando **Lucide Icons** para compor uma interface clean e minimalista inspirada no Notion. Toda a definição das 10 áreas temáticas e da página de Visão Geral será centralizada em um catálogo tipado estático (`src/config/areas.ts`), permitindo renderizar a sidebar, os cards de atalho da tela inicial e uma rota dedicada para cada aba (`/areas/[slug]`) sem necessidade de autenticação ou banco de dados nesta etapa.

A arquitetura prioriza simplicidade, extensibilidade e responsividade desktop-first: um layout raiz compartilhado (`AppShell`) mantém a sidebar fixa em telas desktop e a converte em drawer/menu recolhível em viewports móveis, enquanto o roteamento nativo do App Router garante URLs compartilháveis e suporte completo ao histórico do navegador.

## Arquitetura do sistema

### Visão dos componentes

- **`src/config/areas.ts` (Catálogo de Áreas):** Fonte única de verdade contendo a lista ordenada das 10 áreas de 2027 (`slug`, `title`, `summary`, `iconName`, `placeholderHint`) e helpers puros de consulta (`getAllAreas`, `getAreaBySlug`).
- **`src/components/AppShell.tsx` (Layout Principal):** Componente Client que coordena a barra lateral (`Sidebar`), o cabeçalho mobile com botão hambúrguer e a área de conteúdo principal (`<main>`), controlando o estado de abertura/fechamento do menu em telas pequenas.
- **`src/components/Sidebar.tsx` (Navegação Lateral):** Renderiza o link para **Visão Geral 2027** (`/`) e os 10 links das abas (`/areas/[slug]`), destacando o item ativo via `usePathname()` e disparando fechamento automático no mobile ao navegar.
- **`src/components/OverviewGrid.tsx` (Visão Geral 2027):** Componente exibido na rota `/` (`src/app/page.tsx`) com o resumo introdutório de 2027 e a grade responsiva de cards clicáveis para as 10 áreas.
- **`src/components/AreaPlaceholderView.tsx` (Tela Padrão de Aba):** Componente exibido em `/areas/[slug]` (`src/app/areas/[slug]/page.tsx`) com título, ícone, resumo da meta e bloco placeholder delimitado para futura personalização de cada frente.
- **`src/app/layout.tsx` (Root Layout):** Define metadados HTML, fonte base e envolve todas as páginas com o `AppShell`.
- **`src/app/not-found.tsx` (Fallback de Rota):** Trata slugs inexistentes em `/areas/[slug]` com retorno amigável para a Visão Geral.

```text
[src/config/areas.ts]
   ├──> [OverviewGrid] (rota "/") ── clique no card ──┐
   ├──> [Sidebar] (em AppShell) ──── clique na aba ───┼──> Next.js Router ──> [/areas/[slug]]
   └──> [AreaPlaceholderView] (rota "/areas/[slug]") ─┘
```

## Design de implementação

### Principais interfaces

```ts
// src/config/areas.ts
export function getAllAreas(): readonly AreaMeta2027[]
export function getAreaBySlug(slug: string): AreaMeta2027 | undefined
```

```ts
// src/components/Sidebar.tsx
export interface SidebarProps {
  areas: readonly AreaMeta2027[];
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}
```

### Modelos de dados

#### `AreaMeta2027` — definição estática de uma aba temática de 2027

| Campo             | Tipo           | Obrigatório | Descrição                                                     |
| ----------------- | -------------- | ----------- | ------------------------------------------------------------- |
| `slug`            | `string`       | sim         | Identificador kebab-case usado na URL `/areas/[slug]`.        |
| `title`           | `string`       | sim         | Nome exibido na sidebar, no card da Visão Geral e no topo.    |
| `shortLabel`      | `string`       | sim         | Rótulo conciso para exibição na sidebar sem quebras bruscas.  |
| `summary`         | `string`       | sim         | Breve resumo do foco ou objetivo daquela área em 2027.        |
| `icon`            | `AreaIconName` | sim         | Identificador tipado mapeado para um ícone do `lucide-react`. |
| `placeholderHint` | `string`       | sim         | Texto orientativo no bloco placeholder da aba.                |

```text
{
  "slug": "rfec",
  "title": "RFEC (investir tempo — retomada julho)",
  "shortLabel": "RFEC",
  "summary": "Planejamento e dedicação de tempo para a retomada do RFEC a partir de julho de 2027.",
  "icon": "calendar-clock",
  "placeholderHint": "Estrutura inicial pronta. Os blocos e ferramentas desta aba serão definidos na próxima etapa."
}
```

**Slugs definidos para as 10 abas (ordem fixa na sidebar):**

1. `criar-conteudo-grana` — Criar conteúdo + grana
2. `mestrado` — Mestrado (finalizar)
3. `pos-ia-projetos` — Pós de IA + projetos e aprender
4. `rfec` — RFEC (investir tempo — retomada julho)
5. `projeto-prefeitura` — Projeto prefeitura (ou outro)
6. `viagens` — Viajar de avião + viagens
7. `bbts` — BBTS (dar gás)
8. `ingles` — Inglês (investir estudos)
9. `apt-setup` — Arrumar o apt + setup
10. `geg` — GEG

### Endpoints da API

Não aplicável nesta etapa inicial. A aplicação não consome nem expõe endpoints de API; os dados das abas são estáticos e versionados no próprio frontend (`src/config/areas.ts`).

## Pontos de integração

Não aplicável nesta etapa inicial. Conforme o PRD, não há autenticação nem integrações externas.

## Abordagem de testes

A estratégia combina **Vitest + React Testing Library** para validar o catálogo de áreas, a renderização dos componentes e a navegação, e **Playwright** para validar os fluxos reais no navegador (desktop e viewport mobile).

### Testes de unidade

| ID    | Nome do caso de teste                                  | Critérios de aceitação | Resultado esperado                                                               |
| ----- | ------------------------------------------------------ | ---------------------- | -------------------------------------------------------------------------------- |
| TU-01 | Catálogo contém exatamente 10 áreas com slugs únicos   | CA-02                  | `getAllAreas()` retorna 10 itens na ordem definida e sem slugs duplicados.       |
| TU-02 | Busca por slug retorna área válida ou `undefined`      | CA-03, CA-04           | `getAreaBySlug('rfec')` retorna o objeto esperado; slug inválido retorna `undefined`. |
| TU-03 | `AreaPlaceholderView` exibe título, resumo e placeholder | CA-04                | Componente renderiza `title`, `summary` e o bloco placeholder visível.           |

### Testes de integração

| ID    | Nome do caso de teste                                       | Critérios de aceitação | Resultado esperado                                                                   |
| ----- | ----------------------------------------------------------- | ---------------------- | ------------------------------------------------------------------------------------ |
| TI-01 | `Sidebar` lista Visão Geral e 10 abas com estado ativo      | CA-02, CA-03           | Renderiza 11 links de navegação e aplica destaque (`aria-current="page"`) no ativo.  |
| TI-02 | `OverviewGrid` renderiza 10 cards com links para suas rotas | CA-01, CA-03           | Todos os 10 cards exibem título/resumo e apontam para `/areas/[slug]`.               |

### Testes E2E

| ID     | Nome do caso de teste                                      | Critérios de aceitação | Resultado esperado                                                                 |
| ------ | ---------------------------------------------------------- | ---------------------- | ---------------------------------------------------------------------------------- |
| E2E-01 | Acesso à raiz abre Visão Geral 2027 sem login              | CA-01                  | URL `/` carrega diretamente a Visão Geral com os 10 atalhos visíveis.              |
| E2E-02 | Navegação entre abas e histórico do navegador              | CA-03, CA-04           | Clicar em uma aba atualiza a URL, exibe o placeholder e "Voltar" retorna à anterior. |
| E2E-03 | Menu recolhível e ausência de overflow horizontal no mobile | CA-05                 | Em viewport `375x812`, sidebar inicia oculta, abre pelo botão e fecha ao clicar.   |

## Sequenciamento do desenvolvimento

### Ordem de construção

1. **Bootstrap do projeto Next.js:** Inicializar Next.js (App Router), TypeScript, Tailwind CSS, `lucide-react`, Vitest + Testing Library e Playwright, atualizando os comandos em `AGENTS.md`.
2. **Catálogo de áreas (`src/config/areas.ts`) e testes unitários (`TU-01`, `TU-02`):** Garantir a modelagem e integridade das 10 abas antes de construir a UI.
3. **Layout e navegação (`AppShell`, `Sidebar`, `RootLayout`):** Implementar sidebar fixa no desktop, drawer no mobile e destaque da rota ativa.
4. **Telas (`OverviewGrid` em `/` e `AreaPlaceholderView` em `/areas/[slug]` + `not-found.tsx`):** Implementar a Visão Geral 2027 e o template padrão das 10 abas.
5. **Suíte de integração e E2E (`TI-01`..`TI-02`, `E2E-01`..`E2E-03`):** Validar todos os critérios de aceitação em desktop e mobile.

### Dependências técnicas

- Node.js (LTS) e gerenciador de pacotes (`npm` ou `pnpm`) instalados no ambiente local.
- Browsers do Playwright instalados localmente para execução dos testes E2E (`npx playwright install`).

## Monitoramento e observabilidade

Não aplicável com telemetria externa nesta fase local/sem backend. A verificação de integridade é coberta pelo build de produção (`next build`) e pela execução da suíte Vitest + Playwright.

## Considerações técnicas

### Principais decisões

- **Rotas dedicadas `/areas/[slug]` em vez de estado local em memória:** Permite URLs diretas por aba, suporte nativo ao botão voltar do navegador (`RF5`) e facilita evoluir cada aba para uma página própria no futuro (`src/app/areas/[slug]/page.tsx` ou rotas específicas por área).
- **Configuração centralizada em `src/config/areas.ts`:** Evita duplicação da lista de 10 abas entre a `Sidebar` e a `OverviewGrid`.
- **Tailwind CSS + Lucide Icons sem biblioteca pesada de componentes:** Mantém o bundle enxuto, acelera a entrega da estrutura inicial e preserva estética limpa estilo Notion.

### Riscos conhecidos

- **Evolução futura com layouts muito diferentes por aba:** Quando cada tela ganhar funcionalidades próprias, uma rota dinâmica genérica pode ficar limitada. *Mitigação:* no Next.js App Router, basta criar uma pasta estática específica (ex.: `src/app/areas/rfec/page.tsx`) que ela assume prioridade automática sobre `/areas/[slug]`, sem quebrar a sidebar.

### Conformidade com o AGENTS.md e as rules

- Leitura confirmada de `AGENTS.md` e `.agents/rules/project-rules.md`.
- **Restrições aplicadas:** Seguir o fluxo SDD antes de implementar (`prd.md` -> `techspec.md` -> `tasks.md`); manter alterações pequenas e focadas em tarefas aprovadas; não armazenar segredos ou credenciais; atualizar `AGENTS.md` com os comandos reais de `test`, `lint` e `build` após inicializar o projeto Next.js.

### Conformidade com skills

- `.agents/skills/sdd-architect/SKILL.md`: Especificação derivada diretamente de `tasks/prd-metas-2027-estrutura-inicial/prd.md`, preparando a decomposição em tarefas (`criar-tasks`).

### Arquivos relevantes e dependentes

- `tasks/prd-metas-2027-estrutura-inicial/prd.md` (PRD de origem)
- `AGENTS.md` e `.agents/rules/project-rules.md` (regras do repositório)
- `src/config/areas.ts` (a criar)
- `src/components/AppShell.tsx`, `src/components/Sidebar.tsx`, `src/components/OverviewGrid.tsx`, `src/components/AreaPlaceholderView.tsx` (a criar)
- `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/areas/[slug]/page.tsx`, `src/app/not-found.tsx` (a criar)
