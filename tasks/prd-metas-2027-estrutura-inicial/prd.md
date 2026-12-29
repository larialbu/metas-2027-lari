# Documento de Requisitos do Produto (PRD)

## Visão geral

O **Metas 2027** é um espaço web pessoal de organização e clareza mental para reunir, em um único lugar, as principais frentes de vida, carreira, estudos e projetos planejados para 2027. Ele resolve a dispersão de objetivos em anotações soltas ao oferecer uma navegação simples por áreas temáticas, permitindo visualizar o todo e preparar o terreno para detalhar cada frente no futuro.

Nesta primeira etapa, o produto entrega a estrutura inicial da aplicação: uma página de **Visão Geral 2027** combinada com uma **barra lateral (sidebar)** fixa no desktop e adaptável no celular, dando acesso imediato às **10 abas temáticas** definidas pela usuária, sem necessidade de login e com visual clean e minimalista.

## Objetivos

- Centralizar as 10 frentes de 2027 em uma única aplicação web acessível sem fricção (0 telas de autenticação).
- Permitir navegação em até 1 clique (no desktop) ou 2 toques (no mobile, abrindo o menu) entre a Visão Geral e qualquer uma das 10 abas temáticas.
- Estabelecer uma base estrutural limpa e extensível, onde cada aba já nasce identificada com título, resumo da meta e área placeholder pronta para receber funcionalidades específicas nas próximas iterações.
- Garantir experiência responsiva e legível tanto em desktop/notebook quanto em dispositivos móveis.

## Histórias de usuário

- **US1:** Como usuária organizando meu ano de 2027, quero abrir o site diretamente na tela de **Visão Geral 2027** para enxergar rapidamente todas as minhas 10 frentes e acessar qualquer uma delas por atalhos.
- **US2:** Como usuária navegando entre objetivos diferentes, quero usar uma **sidebar** com todas as abas listadas para alternar de contexto de forma rápida e previsível.
- **US3:** Como usuária entrando em uma aba específica (ex.: *Mestrado*, *RFEC*, *BBTS*), quero ver o título da área, um breve resumo do foco daquela meta e um espaço placeholder limpo para saber exatamente o que será construído ali depois.
- **US4:** Como usuária acessando pelo celular, quero que a sidebar se adapte em um menu recolhível para que o conteúdo principal continue confortável de ler em telas pequenas.

## Principais funcionalidades

### 1. Tela Inicial — Visão Geral 2027
Ponto de entrada padrão ao abrir o site, oferecendo uma visão panorâmica das 10 frentes de 2027 e atalhos diretos para cada aba.
- **RF1:** Ao acessar a raiz da aplicação, o sistema deve exibir a tela **Visão Geral 2027** sem exigir login ou cadastro.
- **RF2:** A Visão Geral deve apresentar um resumo introdutório do espaço de 2027 e cards/atalhos clicáveis para todas as 10 abas temáticas.

### 2. Navegação por Sidebar e 10 Abas Temáticas
Menu lateral persistente no desktop (e recolhível no mobile) contendo o link para a Visão Geral e as 10 abas temáticas solicitadas, mantendo destaque visual na aba ativa.
- **RF3:** A sidebar deve listar a opção **Visão Geral 2027** e exatamente as 10 abas temáticas abaixo:
  1. Criar conteúdo + grana
  2. Mestrado (finalizar)
  3. Pós de IA + projetos e aprender
  4. RFEC (investir tempo — retomada julho)
  5. Projeto prefeitura (ou outro)
  6. Viajar de avião + viagens
  7. BBTS (dar gás)
  8. Inglês (investir estudos)
  9. Arrumar o apt + setup
  10. GEG
- **RF4:** Ao selecionar qualquer item na sidebar ou um card na Visão Geral, a área de conteúdo principal deve exibir a tela correspondente e destacar o item ativo na sidebar.
- **RF5:** A navegação entre abas deve atualizar a rota/URL (ou estado navegável) de forma que cada aba possa ser acessada diretamente e o botão de voltar do navegador funcione normalmente.

### 3. Estrutura Padrão das Telas de Aba (Placeholder Inicial)
Cada uma das 10 abas terá uma estrutura inicial uniforme para organizar o espaço antes de implementar os recursos específicos de cada área.
- **RF6:** Cada aba temática deve exibir:
  - Título da aba e ícone/identificador sutil.
  - Breve resumo da meta/foco daquela frente em 2027.
  - Área placeholder claramente delimitada indicando que o conteúdo e as ferramentas específicas dessa tela serão adicionados na próxima fase.

### 4. Responsividade Desktop-First
Layout pensado prioritariamente para uso em desktop/notebook, mas funcional em telas menores.
- **RF7:** Em telas desktop, a sidebar deve permanecer visível ao lado da área de conteúdo principal.
- **RF8:** Em telas menores (mobile/tablet estreito), a sidebar deve ser recolhida e acessível por meio de um botão de menu (ex.: ícone hambúrguer), fechando automaticamente após a seleção de uma aba.

## Critérios de aceitação

- **CA-01 (RF1, RF2):** Dado que a usuária acessa o site pela primeira vez, quando a página termina de carregar, então a tela **Visão Geral 2027** é exibida diretamente (sem tela de login) com atalhos para as 10 abas temáticas.
- **CA-02 (RF3):** Dado que a aplicação está aberta, quando a usuária observa a sidebar, então estão visíveis a opção de Visão Geral e todas as 10 abas temáticas especificadas.
- **CA-03 (RF4, RF5):** Dado que a usuária está na Visão Geral ou em qualquer aba, quando clica em outra aba na sidebar ou em um atalho da Visão Geral, então o conteúdo principal muda para a aba escolhida, o item correspondente fica destacado na sidebar e a navegação do navegador (voltar/avançar) funciona corretamente.
- **CA-04 (RF6):** Dado que a usuária acessa qualquer uma das 10 abas temáticas, quando a tela é renderizada, então são exibidos o título da área, o breve resumo da meta e o bloco placeholder indicando a futura personalização daquela tela.
- **CA-05 (RF7, RF8):** Dado que a usuária redimensiona a janela ou acessa pelo celular, quando a largura da tela é reduzida para viewport mobile, então a sidebar se recolhe em um menu acionável por botão sem quebrar o layout nem gerar rolagem horizontal.

## Experiência do usuário

- **Perfil de usuário:** Uso individual/pessoal da própria criadora para organizar metas, estudos, trabalho, projetos e vida pessoal em 2027.
- **Diretrizes visuais:** Estética **clean e minimalista** (inspirada no Notion), com bastante respiro visual, tipografia legível, contraste confortável, hierarquia clara entre sidebar e área de conteúdo, e ícones discretos para diferenciar cada frente.
- **Fluxo principal:** Abrir o site -> visualizar o panorama de 2027 na Visão Geral -> clicar em uma das 10 abas pela sidebar ou pelos cards -> ler o contexto da aba e navegar livremente entre as frentes.
- **Acessibilidade básica:** Contraste adequado entre texto e fundo, navegação por teclado nos itens da sidebar/cards, e rótulos claros em botões de menu mobile.

## Restrições técnicas de alto nível

- **Acesso sem autenticação:** O sistema não deve exigir login, senha ou integração com provedores de identidade nesta versão inicial.
- **Simplicidade e leveza:** A estrutura inicial deve carregar rapidamente no navegador, sem dependências pesadas ou integrações externas obrigatórias.
- **Privacidade e dados:** Como não há autenticação nem persistência complexa nesta fase, nenhum dado sensível ou credencial deve ser armazenado ou exposto.
- **Extensibilidade:** A organização das rotas/abas deve facilitar a adição futura de conteúdo e funcionalidades independentes em cada uma das 10 telas sem precisar refazer a navegação principal.

## Fora do escopo

- Sistema de login, cadastro, perfis de usuário ou controle de permissões.
- Funcionalidades específicas dentro de cada aba (ex.: planilhas financeiras, cronogramas, listas de tarefas persistidas em banco de dados, upload de arquivos, calendários ou dashboards com métricas reais).
- Persistência em backend/banco de dados ou sincronização em nuvem nesta etapa inicial.
- Integrações com ferramentas externas (Notion, Google Calendar, Trello etc.).
- Notificações, lembretes automáticos ou recursos colaborativos multiusuário.
