# Tarefa 1.0: Bootstrap do projeto Next.js e suíte de testes

## Visão geral

Inicializar a base técnica do projeto **Metas 2027** com Next.js (App Router), TypeScript, Tailwind CSS, `lucide-react`, Vitest + React Testing Library e Playwright, garantindo que os comandos de `test`, `lint` e `build` estejam configurados e documentados no `AGENTS.md`.

<skills>
### Conformidade com skills

- `.agents/skills/sdd-architect/SKILL.md`: Seguir o fluxo SDD e manter a estrutura baseline do repositório intacta.
</skills>

<rules>
### Conformidade com o AGENTS.md e as rules

- Leitura confirmada de `AGENTS.md` e `.agents/rules/project-rules.md`.
- Manter alterações restritas ao escopo desta tarefa e atualizar `AGENTS.md` com os comandos reais de execução, lint, build e testes após o setup.
- Não incluir credenciais, chaves ou segredos em arquivos rastreados.
</rules>

<requirements>
- Aplicação web inicializada com Next.js (App Router), TypeScript e Tailwind CSS.
- Pacote `lucide-react` instalado para ícones da interface.
- Suítes Vitest + React Testing Library e Playwright configuradas e executáveis via scripts do `package.json`.
</requirements>

## Subtarefas

- [x] 1.1 Inicializar o projeto Next.js (App Router + TypeScript + Tailwind CSS) na raiz do workspace sem sobrescrever `AGENTS.md`, `.agents/`, `docs/` ou `tasks/`.
- [x] 1.2 Instalar `lucide-react` e configurar estilos globais limpos/minimalistas em `src/app/globals.css`.
- [x] 1.3 Configurar Vitest + React Testing Library (`vitest.config.ts`) e Playwright (`playwright.config.ts`), adicionando scripts `test`, `test:e2e`, `lint` e `build` ao `package.json`.
- [x] 1.4 Atualizar `AGENTS.md` com a stack e os comandos reais de `Run / Test`.

## Detalhes de implementação

Consulte as seções **Resumo** e **Sequenciamento do desenvolvimento** em `tasks/prd-metas-2027-estrutura-inicial/techspec.md`.

## Critérios de aceitação relacionados

- CA-01
- CA-05

## Testes da tarefa

### Testes de unidade (se aplicável)

- Não aplicável diretamente (setup de infraestrutura; validado por `npm run build` e `npm run lint`).

### Testes de integração (se aplicável)

- Não aplicável nesta tarefa.

### Testes E2E (se aplicável)

- Não aplicável nesta tarefa.

## Arquivos relevantes

- `package.json`
- `tsconfig.json`
- `vitest.config.ts`
- `playwright.config.ts`
- `src/app/globals.css`
- `AGENTS.md`
