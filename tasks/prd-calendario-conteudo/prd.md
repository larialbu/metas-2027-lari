# Documento de Requisitos do Produto (PRD)

## Visão geral

A tela de **Calendário de Conteúdo** integra a área **Criar conteúdo + grana** (`/areas/criar-conteudo-grana`) do aplicativo Metas 2027, oferecendo um planejamento visual mensal das postagens previstas. Em vez de manter anotações soltas ou depender imediatamente de ferramentas externas, a usuária visualiza todo o mês em uma grade de calendário e gerencia o que precisa ser publicado em cada data.

Ao clicar em qualquer dia do calendário, um popup (modal) é aberto exibindo os conteúdos planejados para aquela data e permitindo criar, visualizar, editar ou remover itens com título, descrição, textos de apoio (roteiro, legenda, links e referências), plataformas de publicação e status de andamento. Nesta etapa, os dados são persistidos localmente no navegador, com estrutura tabular já preparada para futura sincronização com o Google Planilhas.

## Objetivos

- Centralizar o planejamento mensal de publicações da frente **Criar conteúdo + grana** em uma única interface visual.
- Permitir o registro completo de cada peça de conteúdo (ideia, descrição, textos de apoio, canais e status) em menos de 3 cliques a partir do calendário.
- Garantir persistência local imediata das alterações no navegador sem perda de dados ao recarregar a página.
- Manter o modelo de dados tabular e desacoplado da UI para viabilizar a futura integração com Google Planilhas sem reescrita das telas.

## Histórias de usuário

- **US1:** Como criadora de conteúdo, quero visualizar um calendário mensal dentro da área **Conteúdo + grana** para enxergar rapidamente quais dias têm publicações planejadas e quais estão livres.
- **US2:** Como criadora de conteúdo, quero navegar entre meses e anos (incluindo voltar ao mês atual com um clique) para planejar pautas futuras e revisar semanas anteriores.
- **US3:** Como criadora de conteúdo, quero clicar em qualquer dia do calendário para abrir um popup com a lista de conteúdos daquele dia e poder adicionar múltiplos conteúdos na mesma data.
- **US4:** Como criadora de conteúdo, quero preencher e editar título, descrição, textos de apoio (legenda, roteiro, links/tópicos), plataformas onde será postado e status (`Pendente`, `Em andamento`, `Postado`) para ter todo o material pronto na hora de publicar.
- **US5:** Como criadora de conteúdo, quero identificar visualmente no próprio card do dia quantos conteúdos existem e o status predominante ou individual de cada item, além de poder excluir ou mover um conteúdo para outro dia se o plano mudar.

## Principais funcionalidades

### 1. Área Conteúdo + grana com foco no Calendário
Substitui o placeholder atual da rota `/areas/criar-conteudo-grana` por uma estrutura com cabeçalho da área e espaço reservado para futuras sub-abas (ex.: **Calendário** ativo agora, com espaço arquitetural para futuras abas como *Ideias* e *Grana*), mantendo o calendário como tela principal.

- **RF1:** A rota `/areas/criar-conteudo-grana` deve exibir a visão de **Calendário de Conteúdo** como conteúdo principal, mantendo o shell de navegação (sidebar/drawer) intacto.
- **RF2:** A estrutura da página deve acomodar futuras abas secundárias da área (ex.: Ideias, Financeiro/Grana) sem exigir refatoração do componente de calendário.

### 2. Grade de Calendário Mensal Interativa
Exibe os dias do mês selecionado em grade semanal (Domingo a Sábado ou Segunda a Domingo consistente), destacando o dia atual e os dias que possuem conteúdos cadastrados.

- **RF3:** O calendário deve permitir navegar para o mês anterior, próximo mês e retornar rapidamente ao mês atual ("Hoje").
- **RF4:** Cada célula de dia deve exibir o número do dia e um resumo visual dos conteúdos agendados (título resumido ou badges com indicador de status), suportando múltiplos itens no mesmo dia sem quebrar o layout.
- **RF5:** Clicar em qualquer dia do calendário deve abrir o popup/modal correspondente àquela data.

### 3. Popup (Modal) do Dia — Lista e Formulário de Conteúdo
Ao clicar em um dia, o modal mostra a data selecionada, os conteúdos já cadastrados para aquele dia e permite adicionar um novo ou editar/excluir existentes.

- **RF6:** O modal do dia deve listar todos os conteúdos daquela data em ordem de criação ou prioridade, permitindo expandir/editar qualquer item ou clicar em "Novo conteúdo".
- **RF7:** Cada conteúdo deve possuir os campos:
  - **Título / Tema** (obrigatório)
  - **Descrição** (resumo do que será abordado)
  - **Textos de apoio** (campo amplo para roteiro, legenda, hashtags, links ou rascunho)
  - **Onde vai ser postado** (seleção múltipla entre: `Instagram (Reels / Carrossel / Stories)`, `TikTok`, `YouTube / Shorts`, `LinkedIn / Threads / X`, `Blog / Newsletter`, além de permitir texto/formato adicional se necessário)
  - **Status** (`Pendente`, `Em andamento`, `Postado`, com padrão `Pendente`)
  - **Data** (pré-preenchida com o dia clicado, editável caso queira reagendar para outro dia)
- **RF8:** O modal deve permitir salvar novo conteúdo, atualizar conteúdo existente e excluir conteúdo (com confirmação ou ação clara para evitar perda acidental).

### 4. Persistência Local Preparada para Sincronização Futura
Armazena os conteúdos localmente no navegador para uso imediato sem banco de dados.

- **RF9:** Toda criação, edição ou exclusão deve ser persistida automaticamente no armazenamento local do navegador (`localStorage`), sobrevivendo a recarregamentos da página.
- **RF10:** O formato armazenado deve usar identificadores únicos (`id`), data em formato ISO (`YYYY-MM-DD`) e campos planos/serializáveis compatíveis com colunas de planilha.

## Critérios de aceitação

- **CA-01 (RF1, RF2):** Dado que a usuária acessa `/areas/criar-conteudo-grana`, quando a página carrega, então o calendário mensal é exibido como tela principal dentro do layout padrão do aplicativo.
- **CA-02 (RF3):** Dado que o calendário está exibindo um mês, quando a usuária clica em "Próximo mês", "Mês anterior" ou "Hoje", então a grade atualiza imediatamente para o período correspondente exibindo os conteúdos salvos daquelas datas.
- **CA-03 (RF4, RF5):** Dado que um dia possui zero, um ou vários conteúdos, quando a usuária visualiza a grade mensal, então vê os indicadores dos conteúdos daquele dia e, ao clicar na célula, abre o popup da data selecionada.
- **CA-04 (RF6, RF7, RF8):** Dado que o popup de um dia está aberto, quando a usuária preenche título, descrição, textos de apoio, seleciona uma ou mais plataformas e escolhe um status (`Pendente`, `Em andamento` ou `Postado`) e salva, então o novo conteúdo passa a aparecer na lista do popup e na célula do calendário.
- **CA-05 (RF7):** Dado um dia com um conteúdo já existente, quando a usuária adiciona um segundo conteúdo no mesmo dia, então ambos permanecem salvos e visíveis no popup e na célula do dia.
- **CA-06 (RF8, RF9):** Dado que a usuária edita ou exclui um conteúdo e recarrega a página, quando o calendário carrega novamente, então as alterações permanecem persistidas.
- **CA-07 (RF7, RF8):** Dado que a usuária tenta salvar um conteúdo sem título ou fecha o formulário, quando valida os campos obrigatórios, então o formulário impede o salvamento sem título e informa claramente o campo necessário.

## Experiência do usuário

- **Layout limpo e legível:** grade mensal responsiva; em telas desktop exibe chips/títulos curtos por dia e em telas menores compacta para contadores/pontos coloridos por status mantendo o clique confortável.
- **Diferenciação visual de status:** cores distintas e acessíveis (com texto + cor, não apenas cor) para `Pendente`, `Em andamento` e `Postado`.
- **Popup confortável para escrita:** como há campo de **descrição** e **textos de apoio** (roteiro/legenda), o modal deve ter largura adequada, rolagem interna se necessário, suporte a fechar com `Esc` ou clique no botão de fechar, e foco automático no campo principal ao criar um item.
- **Acessibilidade:** navegação por teclado nos dias do calendário e nos controles do modal (`role="dialog"`, `aria-modal="true"`, labels associados a todos os inputs).

## Restrições técnicas de alto nível

- **Sem backend/banco nesta etapa:** toda persistência deve ocorrer localmente no navegador (`localStorage`), sem chamadas de rede obrigatórias.
- **Compatibilidade futura com Google Planilhas:** cada item de conteúdo deve ser representado como um registro plano (sem aninhamentos complexos que impeçam mapeamento direto para linhas/colunas de uma planilha).
- **Stack existente:** deve seguir Next.js (App Router), TypeScript, Tailwind CSS e Lucide Icons, mantendo a suíte de testes (`vitest`, React Testing Library e Playwright) passando.

## Fora do escopo

- Integração real com Google Planilhas (autenticação OAuth/Service Account, API routes de sync e botão de sincronização externa) — será especificada e implementada em etapa posterior.
- Upload ou armazenamento de arquivos de mídia pesados (vídeos, imagens RAW) dentro do navegador.
- Publicação automática nas redes sociais (API do Instagram, TikTok, etc.).
- Implementação completa das outras abas da área (como controle financeiro/"Grana" ou banco de ideias separado).
