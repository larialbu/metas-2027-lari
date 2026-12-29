# Tarefa 3.0: Layout principal (`AppShell`) e `Sidebar` responsiva

## Visão geral

Implementar a estrutura de navegação global da aplicação com `Sidebar`, `AppShell` e `RootLayout`, garantindo sidebar fixa em desktop, menu recolhível em dispositivos móveis, destaque visual da aba ativa e estética clean inspirada no Notion.

<skills>
### Conformidade com skills

- `.agents/skills/sdd-architect/SKILL.md`: Seguir os componentes e interfaces definidos na TechSpec.
</skills>

<rules>
### Conformidade com o AGENTS.md e as rules

- Leitura confirmada de `AGENTS.md` e `.agents/rules/project-rules.md`.
- Manter separação clara entre `Sidebar` e `AppShell`, sem lógica de negócio acoplada ao layout.
</rules>

<requirements>
- RF3: Exibir na sidebar a opção **Visão Geral 2027** (`/`) e todas as 10 abas temáticas (`/areas/[slug]`).
- RF4: Destacar o item ativo na sidebar conforme a rota atual.
- RF7: Manter sidebar visível em telas desktop.
- RF8: Recolher a sidebar em telas mobile com botão de abertura e fechamento automático ao selecionar uma aba.
</requirements>

## Subtarefas

- [x] 3.1 Criar mapeamento seguro de ícones `lucide-react` para `AreaIconName` (ex.: `src/components/AreaIcon.tsx`).
- [x] 3.2 Implementar `src/components/Sidebar.tsx` com link para Visão Geral, lista das 10 abas, `aria-current="page"` no item ativo e callback `onCloseMobile`.
- [x] 3.3 Implementar `src/components/AppShell.tsx` com sidebar fixa no desktop (`md:`), cabeçalho mobile com botão hambúrguer e overlay/drawer recolhível.
- [x] 3.4 Integrar `AppShell` em `src/app/layout.tsx` com metadados de **Metas 2027**.
- [x] 3.5 Escrever e executar o teste de integração `TI-01`.

## Detalhes de implementação

Consulte as seções **Arquitetura do sistema (Visão dos componentes)** e **Principais interfaces** em `tasks/prd-metas-2027-estrutura-inicial/techspec.md`.

## Critérios de aceitação relacionados

- CA-02
- CA-03
- CA-05

## Testes da tarefa

### Testes de unidade (se aplicável)

- Não aplicável isoladamente (coberto pelo teste de integração `TI-01`).

### Testes de integração (se aplicável)

- [x] TI-01 — `Sidebar` lista Visão Geral e 10 abas com estado ativo

### Testes E2E (se aplicável)

- Não aplicável nesta tarefa (coberto na Tarefa 5.0).

## Arquivos relevantes

- `src/components/AreaIcon.tsx`
- `src/components/Sidebar.tsx`
- `src/components/Sidebar.test.tsx`
- `src/components/AppShell.tsx`
- `src/app/layout.tsx`
