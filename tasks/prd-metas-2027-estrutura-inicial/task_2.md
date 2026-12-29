# Tarefa 2.0: Catálogo tipado das 10 áreas de 2027

## Visão geral

Criar o catálogo estático e tipado das 10 áreas temáticas de 2027 em `src/config/areas.ts`, definindo o contrato `AreaMeta2027`, a lista ordenada das abas e as funções puras de consulta (`getAllAreas` e `getAreaBySlug`), além dos testes unitários correspondentes.

<skills>
### Conformidade com skills

- `.agents/skills/sdd-architect/SKILL.md`: Seguir o contrato definido na TechSpec antes da construção da UI.
</skills>

<rules>
### Conformidade com o AGENTS.md e as rules

- Leitura confirmada de `AGENTS.md` e `.agents/rules/project-rules.md`.
- Alteração pequena e autocontida vinculada à tarefa `2.0`.
</rules>

<requirements>
- RF3: Definir exatamente as 10 abas temáticas especificadas no PRD, na ordem definida.
- RF6: Fornecer título, ícone tipado, resumo da meta e texto placeholder para cada área.
</requirements>

## Subtarefas

- [x] 2.1 Criar os tipos `AreaIconName` e `AreaMeta2027` em `src/config/areas.ts`.
- [x] 2.2 Preencher o catálogo `AREAS_2027` com as 10 abas (`criar-conteudo-grana`, `mestrado`, `pos-ia-projetos`, `rfec`, `projeto-prefeitura`, `viagens`, `bbts`, `ingles`, `apt-setup`, `geg`).
- [x] 2.3 Implementar e exportar `getAllAreas()` e `getAreaBySlug(slug)`.
- [x] 2.4 Escrever e executar os testes unitários `TU-01` e `TU-02`.

## Detalhes de implementação

Consulte as seções **Principais interfaces** e **Modelos de dados (`AreaMeta2027`)** em `tasks/prd-metas-2027-estrutura-inicial/techspec.md`.

## Critérios de aceitação relacionados

- CA-02
- CA-03
- CA-04

## Testes da tarefa

### Testes de unidade (se aplicável)

- [x] TU-01 — Catálogo contém exatamente 10 áreas com slugs únicos
- [x] TU-02 — Busca por slug retorna área válida ou `undefined`

### Testes de integração (se aplicável)

- Não aplicável nesta tarefa.

### Testes E2E (se aplicável)

- Não aplicável nesta tarefa.

## Arquivos relevantes

- `src/config/areas.ts`
- `src/config/areas.test.ts`
