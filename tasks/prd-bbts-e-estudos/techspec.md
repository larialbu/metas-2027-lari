# Especificação técnica

## Resumo

A entrega implementa duas áreas independentes no aplicativo Metas 2027, ambas com persistência local no navegador (`localStorage`):
1. **BBTS (`/areas/bbts`):** workspace com abas dinâmicas por projeto em andamento (**IA Hub**, **SIGOV** e projetos personalizados), contendo espaço amplo de anotações e lista de próximos passos por projeto.
2. **Estudos (`/areas/pos-ia-projetos`, rótulo "Estudos"):** renomeia a área para **Estudos** no menu lateral, exibe link de referência para `https://www.laricode.com/` e oferece três abas — **Estudos IA**, **Estudos Full Stack** (trilhas quebradas do roadmap sem marcação de concluído, com anotações por fase) e **Projetos** (sugestões iniciais + CRUD de projetos).

## Arquitetura do sistema

### Visão dos componentes

- **`src/config/areas.ts`** (modificado): renomeia `pos-ia-projetos` para `title: "Estudos"`, `shortLabel: "Estudos"` e inclui `"bbts"` e `"pos-ia-projetos"` em `ENABLED_AREA_SLUGS`.
- **`src/app/areas/[slug]/page.tsx`** (modificado): renderiza `BbtsWorkspace` para `bbts` e `EstudosWorkspace` para `pos-ia-projetos`.
- **`src/types/bbts-estudos.ts`** (novo): define `BbtsProject`, `BbtsProjectStep`, `StudyTrackPhase`, `StudyProjectItem` e `StudyProjectStatus`.
- **`src/lib/bbts-estudos-storage.ts`** (novo): seed inicial de **IA Hub** e **SIGOV** na BBTS, trilhas **IA** e **Full Stack** baseadas no roadmap de `https://www.laricode.com/` (sem checkbox de conclusão) e sugestões iniciais na aba **Projetos**, com `load`/`save` em `localStorage`.
- **`src/components/bbts/BbtsWorkspace.tsx`** (novo): abas por projeto (**IA Hub**, **SIGOV**, etc.), adição/remoção de abas personalizadas, editor de anotações e lista de próximos passos por projeto.
- **`src/components/estudos/EstudosWorkspace.tsx`** (novo): cabeçalho com link para `https://www.laricode.com/` e 3 abas (**Estudos IA**, **Estudos Full Stack**, **Projetos**), exibindo as fases quebradas com tópicos, tags de stack, campo de anotações por fase e CRUD de projetos sugeridos/personalizados.

## Design de implementação

### Modelos de dados

#### `BbtsProject`
- `id: string`, `name: string`, `notes: string`, `nextSteps: { id: string; text: string; done: boolean }[]`, `isCustom: boolean`

#### `StudyTrackPhase`
- `id: string`, `track: "ia" | "fullstack"`, `phase: string`, `title: string`, `description: string`, `topics: string[]`, `stack: string[]`, `notes: string`

#### `StudyProjectItem`
- `id: string`, `title: string`, `description: string`, `stack: string`, `status: "ideia" | "fazendo" | "pausado" | "pronto"`, `notes: string`

## Abordagem de testes

- `TU-15`: `loadBbtsProjects` inicia com **IA Hub** e **SIGOV** e persiste anotações/novos projetos isolados por aba.
- `TU-16`: `loadStudyTracks` e `loadStudyProjects` carregam o roadmap quebrado de `laricode.com` e as sugestões de projetos com persistência em `localStorage`.
- `TI-08`: `BbtsWorkspace` alterna entre **IA Hub** e **SIGOV**, cria nova aba de projeto e salva anotações.
- `TI-09`: `EstudosWorkspace` navega entre **Estudos IA**, **Estudos Full Stack** (sem checkboxes de conclusão) e **Projetos**, salvando notas e novos projetos.

## Conformidade com o AGENTS.md e as rules

Leitura confirmada de `AGENTS.md` e `.agents/rules/project-rules.md`.
