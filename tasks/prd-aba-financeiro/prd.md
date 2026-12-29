# Documento de Requisitos do Produto (PRD)

## Visão geral

A funcionalidade **Financeiro** adiciona uma nova aba lateral própria no aplicativo Metas 2027 (rota `/financeiro`), separada das 10 frentes temáticas de 2027, para centralizar a visualização do histórico financeiro pessoal por ano (`2024`, `2025`, `2026` e `2027`). O objetivo é reunir em um único lugar o acompanhamento de entradas, saídas, saldo e lançamentos sem obrigar a usuária a alternar manualmente entre várias planilhas no Google Drive.

Para os anos anteriores (`2024`, `2025` e `2026`), o sistema consome os dados das planilhas do Google Planilhas informadas pela usuária em modo de leitura com botão de atualização manual. Já para o ano de `2027`, os dados permanecem exclusivamente em estado local/temporário no navegador (sem persistência em banco de dados nem escrita em planilha externa), aguardando a decisão arquitetural definitiva sobre armazenar 2027 em um banco de dados ou em uma planilha consolidada com múltiplas abas para todo o aplicativo.

## Objetivos

- Disponibilizar acesso rápido à visão financeira por meio de uma seção própria no menu lateral.
- Consolidar a visualização dos anos `2024`, `2025` e `2026` a partir das respectivas planilhas do Google Planilhas em uma única interface.
- Exibir indicadores resumidos (total de entradas, total de saídas e saldo do período) e a tabela de lançamentos de cada ano.
- Manter `2027` desacoplado de persistência externa definitiva até a definição entre banco de dados ou planilha única multi-abas.

## Histórias de usuário

- **US1:** Como usuária do Metas 2027, quero acessar uma aba **Financeiro** separada no menu lateral para consultar minhas finanças sem misturar com as 10 metas temáticas.
- **US2:** Como usuária, quero alternar entre os anos `2024`, `2025`, `2026` e `2027` para comparar meu histórico e acompanhar o ano atual.
- **US3:** Como usuária, quero visualizar os dados financeiros das minhas planilhas de `2024`, `2025` e `2026` (entradas, saídas, saldo e lista de lançamentos) e clicar em um botão **"Atualizar dados"** quando eu editar algo nas planilhas originais.
- **US4:** Como usuária, quero registrar ou testar lançamentos de `2027` localmente no navegador sem me preocupar com envio para banco ou planilha externa enquanto não decido a arquitetura final de persistência.

## Principais funcionalidades

### 1. Nova Aba Lateral "Financeiro" (`/financeiro`)
Adiciona um item de navegação próprio no menu lateral (`Sidebar`), visualmente separado da lista das 10 áreas de 2027, levando à página `/financeiro`.

- **RF1:** O menu lateral deve exibir a seção/link **Financeiro** separada das 10 áreas temáticas de 2027, com destaque de rota ativa e suporte ao menu recolhível no mobile.
- **RF2:** A rota `/financeiro` deve renderizar o painel financeiro dentro do layout padrão (`AppShell`).

### 2. Seletor de Ano e Visão Consolidada
Permite alternar entre `2024`, `2025`, `2026` e `2027`, exibindo cartões de resumo e tabela de lançamentos do ano selecionado.

- **RF3:** A tela deve oferecer um seletor de ano com as opções `2024`, `2025`, `2026` e `2027`.
- **RF4:** Para o ano selecionado, a interface deve exibir cards de resumo (**Entradas**, **Saídas** e **Saldo**) calculados a partir dos lançamentos exibidos, além da tabela/lista detalhada de lançamentos (data, descrição/categoria, tipo e valor).
- **RF5:** Deve existir filtro simples por mês ou busca textual nos lançamentos do ano selecionado para facilitar consultas.

### 3. Leitura das Planilhas de 2024, 2025 e 2026 (Google Planilhas)
Conecta os anos anteriores em modo somente leitura às planilhas informadas pela usuária, com botão para revalidar/atualizar os dados.

- **RF6:** Cada ano anterior deve mapear para a respectiva planilha de origem:
  - **2024:** `https://docs.google.com/spreadsheets/d/1_idw_2UCTuS5E1kM8en3ejcLB8JumI6uUv56pKrOrf4/edit?gid=1830215706#gid=1830215706`
  - **2025:** `https://docs.google.com/spreadsheets/d/1V7_QEddeikAl10pa1uDx1j73HqjwSGDVEe2vjAz3o58/edit?gid=0#gid=0`
  - **2026:** `https://docs.google.com/spreadsheets/d/1o1M9ee-L_LZ5jOYfKW0vOKT_9SdEKCyBjlZev3yb440/edit?gid=838739326#gid=838739326`
- **RF7:** A tela deve exibir um botão **"Atualizar dados"** quando um ano integrado (`2024`, `2025` ou `2026`) estiver selecionado, permitindo buscar novamente os dados mais recentes da planilha e exibindo estado de carregamento e data/hora da última atualização.
- **RF8:** Caso uma planilha esteja inacessível, sem permissão ou fora do formato esperado, a interface deve exibir mensagem clara de erro/orientação sem quebrar o restante do aplicativo.

### 4. Modo Local Temporário para 2027 (Aguardando Decisão de Persistência)
Mantém o ano de `2027` isolado de integrações externas definitivas.

- **RF9:** Quando o ano `2027` estiver selecionado, os dados devem ficar apenas em estado local do navegador (`localStorage`), sem gravar em banco de dados ou planilha externa.
- **RF10:** A interface do ano `2027` deve indicar claramente que o armazenamento é **local/temporário** até a definição entre banco de dados ou planilha consolidada multi-abas para todo o app.

## Critérios de aceitação

- **CA-01 (RF1, RF2):** Dado que a usuária acessa o aplicativo, quando visualiza o menu lateral, então encontra o item **Financeiro** separado das 10 áreas de 2027 e, ao clicar, navega para `/financeiro`.
- **CA-02 (RF3, RF4):** Dado que a usuária está em `/financeiro`, quando seleciona `2024`, `2025`, `2026` ou `2027`, então a tela atualiza os cards de resumo (Entradas, Saídas, Saldo) e a lista de lançamentos para o ano escolhido.
- **CA-03 (RF6, RF7):** Dado que `2024`, `2025` ou `2026` está selecionado, quando a usuária clica em **"Atualizar dados"**, então o sistema recarrega os dados da planilha correspondente e atualiza os totais e lançamentos exibidos.
- **CA-04 (RF8):** Dado que ocorre falha de rede ou falta de permissão ao ler uma planilha, quando a usuária acessa aquele ano, então uma mensagem amigável de erro é exibida mantendo o seletor de anos e a navegação funcionando.
- **CA-05 (RF9, RF10):** Dado que o ano `2027` está selecionado, quando a usuária visualiza ou adiciona lançamentos locais, então nenhuma chamada externa de escrita é disparada e o aviso de armazenamento local/temporário permanece visível.

## Experiência do usuário

- **Separação clara no menu:** na `Sidebar`, manter `Visão Geral 2027`, uma seção **Financeiro** em destaque discreto e a lista das 10 áreas temáticas de 2027.
- **Clareza de origem dos dados:** exibir um selo discreto indicando a fonte do ano atual (ex.: *"Fonte: Google Planilhas (somente leitura)"* com link para abrir a planilha original nos anos `2024–2026`, e *"Armazenamento local temporário"* em `2027`).
- **Estados vazios e de carregamento:** skeleton/indicador de carregamento ao trocar para anos externos ou clicar em **"Atualizar dados"**; feedback claro quando não houver lançamentos no filtro aplicado.
- **Responsividade e acessibilidade:** tabela adaptada para mobile (cards ou scroll horizontal contido sem quebrar o viewport), contraste adequado para valores positivos/negativos e navegação por teclado no seletor de anos.

## Restrições técnicas de alto nível

- **Sem definição de banco de dados ainda:** não provisionar banco de dados nem gravar dados de `2027` em serviços externos nesta etapa.
- **Segurança de credenciais:** caso a leitura das planilhas utilize Service Account ou API Key do Google Sheets, todas as credenciais e IDs sensíveis devem permanecer exclusivamente no servidor (`.env.local`, fora do controle de versão) conforme o `AGENTS.md`.
- **Flexibilidade de mapeamento de colunas:** como as planilhas de `2024`, `2025` e `2026` já existem, a TechSpec deverá prever um mapeamento/normalização das colunas reais de cada planilha (após inspeção da estrutura de cada aba) para um contrato único exibido pela UI.

## Fora do escopo

- Criação da nova planilha definitiva de `2026` ou da planilha gigante multi-abas de `2027` (aguardando decisão futura da usuária).
- Escrita/edição direta nas planilhas de `2024`, `2025` e `2026` a partir do site.
- Provisionamento de banco de dados (Postgres/Supabase/SQLite) para `2027` ou para as demais áreas do aplicativo.
- Integração automática com extratos bancários (Open Finance / OFX).
