# Tarefa 5.0: Testes E2E de navegação e responsividade

## Visão geral

Implementar e executar a suíte de testes E2E com Playwright para validar o carregamento direto da Visão Geral 2027 sem login, a navegação entre abas com histórico do navegador e o comportamento responsivo da sidebar no mobile.

<skills>
### Conformidade com skills

- `.agents/skills/sdd-architect/SKILL.md`: Validar os critérios de aceitação definidos no PRD e mapeados na TechSpec.
</skills>

<rules>
### Conformidade com o AGENTS.md e as rules

- Leitura confirmada de `AGENTS.md` e `.agents/rules/project-rules.md`.
- Não relaxar asserções nem pular testes; reportar qualquer falha explicitamente.
</rules>

<requirements>
- Validar ponta a ponta os requisitos `RF1` a `RF8` em navegador real (desktop e mobile).
</requirements>

## Subtarefas

- [x] 5.1 Criar a suíte E2E em `e2e/navigation.spec.ts` cobrindo `E2E-01`, `E2E-02` e `E2E-03`.
- [x] 5.2 Executar a suíte completa (`npm run test`, `npm run test:e2e`, `npm run lint` e `npm run build`) e confirmar todos os cenários passando.

## Detalhes de implementação

Consulte a seção **Abordagem de testes — Testes E2E** em `tasks/prd-metas-2027-estrutura-inicial/techspec.md`.

## Critérios de aceitação relacionados

- CA-01
- CA-02
- CA-03
- CA-04
- CA-05

## Testes da tarefa

### Testes de unidade (se aplicável)

- Não aplicável nesta tarefa.

### Testes de integração (se aplicável)

- Não aplicável nesta tarefa.

### Testes E2E (se aplicável)

- [x] E2E-01 — Acesso à raiz abre Visão Geral 2027 sem login
- [x] E2E-02 — Navegação entre abas e histórico do navegador
- [x] E2E-03 — Menu recolhível e ausência de overflow horizontal no mobile

## Arquivos relevantes

- `e2e/navigation.spec.ts`
- `playwright.config.ts`
