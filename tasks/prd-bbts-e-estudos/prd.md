# Documento de Requisitos do Produto (PRD)

## Visão geral

Esta especificação cobre a ativação e construção de duas áreas centrais da rotina técnica de 2027: **BBTS** (`/areas/bbts`, no grupo **Trabalho & Projetos**) e **Estudos** (`/areas/pos-ia-projetos`, renomeada de *Pós IA + projetos* para **Estudos** no grupo **Estudos & Formação**).

Na área **BBTS**, a usuária acompanha exclusivamente os projetos em que está atuando no momento (**IA Hub** e **SIGOV**, com opção de adicionar novas abas de projetos), contando com um espaço de anotações e registro de andamento dedicado para cada projeto. Na área **Estudos**, a interface é organizada em três abas: **Estudos IA** e **Estudos Full Stack** — estruturadas a partir da quebra do roadmap publicado em `https://www.laricode.com/`, sem marcação obrigatória de conclusão — e **Projetos**, com uma lista de projetos práticos sugeridos (e editáveis) para aplicar os estudos.

## Objetivos

- Centralizar as anotações e o acompanhamento dos projetos em andamento na **BBTS** (`IA Hub`, `SIGOV` e futuros projetos) em abas separadas.
- Transformar a antiga frente *Pós IA + projetos* em **Estudos**, espelhando as trilhas de **IA Aplicada & Agentes** e **Arquitetura & Full Stack** de `https://www.laricode.com/` de forma leve, sem barra de progresso ou marcação de concluído.
- Oferecer uma aba de **Projetos** com sugestões práticas iniciais integrando IA e Full Stack, permitindo adicionar e gerenciar novos projetos.
- Ativar ambas as abas (**BBTS** e **Estudos**) no menu lateral com persistência local no navegador (`localStorage`).

## Histórias de usuário

- **US1:** Como desenvolvedora na BBTS, quero abrir a aba **BBTS** e alternar entre os projetos em que estou atuando (**IA Hub**, **SIGOV** e outros que eu adicionar) para manter minhas anotações e próximos passos organizados por projeto.
- **US2:** Como estudante de IA e Full Stack, quero acessar **Estudos** e visualizar minhas trilhas quebradas por fases/tópicos em **Estudos IA** e **Estudos Full Stack** (baseadas no meu roadmap em `https://www.laricode.com/`) com espaço para anotações de estudo, sem pressão de marcar itens como concluídos.
- **US3:** Como desenvolvedora, quero acessar a aba **Projetos** dentro de **Estudos** para consultar ideias de projetos práticos sugeridos e cadastrar meus próprios projetos para tirar do papel.

## Principais funcionalidades

### 1. Área BBTS (`/areas/bbts`) — Abas por Projeto e Anotações
Substitui o placeholder atual de `/areas/bbts` por um workspace com abas dinâmicas de projetos e espaço de anotações persistido localmente.

- **RF1:** A aba **BBTS** deve ser habilitada no menu lateral (`Sidebar`) e abrir `/areas/bbts`.
- **RF2:** A tela deve iniciar com as abas **IA Hub** e **SIGOV**, permitindo também criar novas abas de projeto (e remover projetos personalizados, se desejado).
- **RF3:** Cada aba de projeto deve oferecer um campo de **Anotações** amplo e uma lista simples de **Próximos passos / Lembretes** do projeto, salvos automaticamente no `localStorage`.

### 2. Área Estudos (`/areas/pos-ia-projetos`, rótulo "Estudos")
Renomeia a área no menu lateral de `Pós IA + projetos` para **Estudos**, habilita o link e entrega três abas internas.

- **RF4:** No menu lateral e no título da página, o rótulo deve ser **Estudos**, com link direto para `https://www.laricode.com/` exibido no cabeçalho como referência do roadmap original.
- **RF5:** **Aba "Estudos IA":** exibe a trilha quebrada em blocos/tópicos a partir do roadmap de `https://www.laricode.com/` (*Fase 01: LLMs, Harness, Context Engineering & Spec-Driven Development*; *Fase 02: Agentes Autônomos, Construção de Agentes & Protocolo MCP*; *Fase 03: RAG Avançado, Second Brain & Governança em Produção*), sem checkboxes de "concluído" e com espaço de anotações por bloco.
- **RF6:** **Aba "Estudos Full Stack":** exibe a trilha quebrada em blocos/tópicos a partir do roadmap de `https://www.laricode.com/` (*Fase 01: Micro Frontends, React, Next.js & Performance*; *Fase 02: Microsserviços em NestJS, DDD & Clean Architecture*; *Fase 03: Contêineres, Kubernetes & Esteiras CI/CD*), sem checkboxes de "concluído" e com espaço de anotações por bloco.
- **RF7:** **Aba "Projetos":** exibe uma lista de projetos para fazer (pré-populada com sugestões práticas combinando IA + Full Stack, como *Second Brain pessoal com RAG*, *Servidor MCP customizado para produtividade*, *Microsserviço NestJS + Redis com fila assíncrona* e *Dashboard Full Stack com Evals de Agentes*), permitindo adicionar novos projetos, editar notas/stack, mudar status (`Ideia`, `Fazendo`, `Pausado`, `Pronto`) e excluir itens.

### 3. Persistência Local
- **RF8:** Todas as anotações da BBTS, projetos adicionados, notas das trilhas de Estudos e lista de Projetos devem ser salvos no `localStorage`.

## Critérios de aceitação

- **CA-01 (RF1, RF2, RF3, RF8):** Dado que a usuária acessa **BBTS** pelo menu lateral, quando alterna entre **IA Hub** e **SIGOV** (ou cria uma nova aba de projeto) e escreve anotações, então os dados ficam isolados por projeto e persistem após recarregar a página.
- **CA-02 (RF4):** Dado que a usuária visualiza o menu lateral, quando observa o grupo **Estudos & Formação**, então vê o item ativo **Estudos** (em vez de *Pós IA + projetos*) e, ao abrir a página, vê o link para `https://www.laricode.com/`.
- **CA-03 (RF5, RF6, RF8):** Dado que a usuária navega entre **Estudos IA** e **Estudos Full Stack**, quando visualiza as fases do roadmap, então não há marcação obrigatória de conclusão e suas anotações em cada bloco persistem após recarregar a página.
- **CA-04 (RF7, RF8):** Dado que a usuária acessa a aba **Projetos** em **Estudos**, quando visualiza a lista inicial de sugestões ou adiciona um novo projeto, então o item é exibido e mantido após recarregar a página.

## Experiência do usuário

- **Leveza nas trilhas de estudo:** sem medidores de porcentagem ou cobrança de "concluído" nas fases do roadmap; foco em clareza dos tópicos, tags de stack e espaço confortável para anotações livres.
- **Organização prática na BBTS:** troca rápida entre **IA Hub** e **SIGOV** em abas horizontais no topo da página.
- **Acessibilidade:** `role="tablist"` e `role="tab"` com `aria-selected`, labels em todos os campos e links externos abrindo em nova aba.

## Restrições técnicas de alto nível

- Persistência exclusivamente local no `localStorage` nesta etapa.
- Manter a rota `/areas/pos-ia-projetos` para compatibilidade de URL, alterando apenas o título/rótulo visível para **Estudos**.

## Fora do escopo

- Sincronização bidirecional automática com o site `https://www.laricode.com/` (o conteúdo do roadmap é estruturado localmente com link de referência para o site).
- Integração com Jira, GitHub ou sistemas internos da BBTS.
