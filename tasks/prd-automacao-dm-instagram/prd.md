# Documento de Requisitos do Produto (PRD)

## Visão geral

A funcionalidade de **Automação de DMs (Instagram)** centraliza no espaço **Metas 2027 (`metas.laricode`)** o fluxo de resposta automática via Mensagem Direta (DM) para comentários em posts e Reels da conta profissional `@lari.devcode`, inspirada em ferramentas como Reachlee/ManyChat, mas integrada diretamente ao ecossistema pessoal da usuária e posicionada no menu lateral logo abaixo de **Conteúdo** (em **Trabalho & Projetos**).

O objetivo é eliminar a dependência de ferramentas pagas com limite mensal rígido e permitir que a criadora configure gatilhos por palavra-chave (ou qualquer comentário), personalize a mensagem de DM com botão/link de destino (ex.: `https://larialbu.github.io/lari-recursos/`), acompanhe execuções e taxa de clique (CTR), visualize a caixa de entrada/histórico de disparos e conecte o Webhook oficial da Meta (Instagram Graph API) na Vercel.

## Objetivos

- Permitir a criação, edição, pausa/ativação e exclusão de regras de automação comentário → DM em menos de 1 minuto.
- Receber eventos reais de comentários via Webhook oficial do Instagram Graph API e disparar a DM automática dentro da janela permitida pela Meta.
- Exibir métricas objetivas por automação (status **Ao Vivo / Pausada**, quantidade de execuções e CTR) e histórico de DMs enviadas na aba **Caixa de entrada**.
- Oferecer modo de simulação/teste imediato quando as credenciais da Meta ainda não estiverem configuradas nas variáveis de ambiente da Vercel.

## Histórias de usuário

- **US1:** Como criadora de conteúdo (`@lari.devcode`), quero cadastrar uma automação ligada a um Post ou Reel com palavras-chave (ex.: `link`, `recursos`, `eu quero`) para que quem comentar receba automaticamente uma DM com o texto e o link desejado.
- **US2:** Como usuária, quero pesquisar, filtrar por gatilho ou status (**Ao Vivo**, **Pausada**) e pausar/reativar qualquer automação com um clique na lista principal.
- **US3:** Como usuária, quero visualizar uma **Caixa de entrada / Histórico** com as mensagens enviadas automaticamente, o @ do destinatário, a data/hora e o status do envio (enviado via Meta API ou simulado).
- **US4:** Como administradora do app na Vercel, quero configurar e verificar o status da conexão com a Meta (IG User ID, Access Token, Verify Token e URL do Webhook) diretamente na tela de configuração da aba, além de poder testar um disparo simulado antes de publicar em produção.

## Principais funcionalidades

### 1. Navegação e Posicionamento no Menu Lateral
- Nova frente habilitada em **Trabalho & Projetos**, posicionada **imediatamente abaixo de Conteúdo**, com rota dedicada (`/areas/automacao-dm`).
- **RF1:** Exibir o item **Automação DM** no `Sidebar` logo após **Conteúdo**, mantendo a identidade visual `metas.laricode`.

### 2. Lista de Automações (estilo Reachlee)
- Visão principal com barra de pesquisa por nome/palavra-chave, filtros por tipo de gatilho (**Qualquer gatilho**, **Comentário em Post/Reel**, **Resposta em Story**) e status (**Qualquer status**, **Ao Vivo**, **Pausada**), além do botão **+ Nova automação**.
- Cada item exibe status (`AO VIVO` / `PAUSADA`), título da regra, resumo do gatilho (ex.: `Comentário em Post ou Reel · palavra-chave`), contagem de **Execuções**, **CTR (%)**, última atualização e ações rápidas (ativar/pausar, simular disparo, editar, excluir).
- **RF2:** Permitir criar, editar, duplicar/pausar e excluir regras de automação com persistência local e sincronização com a planilha master.

### 3. Editor / Modal de Nova Automação
- Campos para: nome da automação, tipo de gatilho (`Comentário em Post ou Reel` / `Qualquer comentário`), URL ou ID do post/reel alvo (opcional, ou todos os posts), palavras-chave separadas por vírgula, mensagem de boas-vindas da DM, texto do botão (ex.: `Envie-me o link` / `Acessar recursos`) e URL de destino.
- **RF3:** Validar campos obrigatórios (nome, palavra-chave ou modo qualquer comentário, mensagem e URL válida quando botão habilitado) antes de salvar.

### 4. Caixa de Entrada / Histórico de Envios
- Aba interna **Caixa de entrada** exibindo lista de conversas/disparos realizados com busca por usuário/mensagem, filtro (**Todos**, **Enviados**, **Simulados**, **Com erro**) e painel de detalhe mostrando o comentário gatilho e a DM enviada com o botão de link.
- **RF4:** Registrar cada disparo real (via webhook) ou simulado no histórico, incrementando o contador de execuções da regra correspondente.

### 5. Conexão Instagram Graph API & Webhook (Meta)
- Aba interna **Conexão & Webhook** exibindo:
  - Status da integração (conectado via variáveis de ambiente na Vercel vs. modo local/simulação).
  - URL do endpoint de Webhook pronto para copiar (`/api/instagram/webhook`) e instruções objetivas de configuração no Meta for Developers (`instagram_basic`, `instagram_manage_comments`, `instagram_manage_messages`).
  - Botão **Simular comentário** para testar o fluxo completo (match de palavra-chave → geração de DM → registro na Caixa de Entrada) sem depender da revisão da Meta.
- **RF5:** Disponibilizar endpoint de verificação (`GET`) e recebimento de eventos (`POST`) de Webhook do Instagram Graph API com validação de `hub.verify_token` e disparo automático de DM quando a regra ativa corresponder ao comentário.

## Critérios de aceitação

- **CA-01 (RF1):** Dado que o usuário acessa qualquer tela do sistema, quando observa o menu lateral em **Trabalho & Projetos**, então o item **Automação DM** aparece imediatamente abaixo de **Conteúdo** e leva à rota `/areas/automacao-dm`.
- **CA-02 (RF2, RF3):** Dado que o usuário está em **Automação DM**, quando cria uma nova automação com nome, palavra-chave, mensagem e link e clica em salvar, então a automação aparece na lista com status inicial configurável, contagem de execuções zerada e persiste após recarregar a página.
- **CA-03 (RF2):** Dado que existe uma automação na lista, quando o usuário filtra por texto ou status, ou alterna entre **Ao Vivo** e **Pausada**, então a lista atualiza imediatamente refletindo o filtro e o novo status.
- **CA-04 (RF4, RF5):** Dado que o usuário aciona **Simular comentário** com uma palavra-chave correspondente a uma automação **Ao Vivo**, quando a simulação executa, então o contador de execuções da regra é incrementado e o registro da DM enviada aparece na aba **Caixa de entrada**.
- **CA-05 (RF5):** Dado que o Webhook recebe uma requisição `GET` da Meta com `hub.mode=subscribe` e `hub.verify_token` válido, quando o token confere com a variável de ambiente configurada, então retorna `200` com `hub.challenge`; caso contrário retorna `403`.

## Experiência do usuário

- Seguir integralmente a identidade visual `metas.laricode` (fundo `#faf8f4`, cards brancos `#ffffff` com borda `#e4dfd4`, títulos em `Bricolage Grotesque`, corpo em `Manrope`, métricas/tags em `JetBrains Mono`, botões em pílula `rounded-full` com hover em `#2455ff`).
- Organizar a tela em três abas limpas e diretas: **Automações**, **Caixa de entrada** e **Conexão & Webhook**.
- Garantir feedback claro de estado vazio, mensagens de erro acessíveis (`role="alert"`) e usabilidade responsiva em desktop e mobile.

## Restrições técnicas de alto nível

- A execução real de respostas automáticas a comentários do Instagram exige conta Instagram Profissional (Criador ou Business) vinculada a um App na Meta for Developers com permissões `instagram_basic`, `instagram_manage_comments` e `instagram_manage_messages` aprovadas, além das credenciais configuradas via variáveis de ambiente (nunca em código rastreado).
- Segredos (`META_APP_SECRET`, `META_VERIFY_TOKEN`, `INSTAGRAM_ACCESS_TOKEN`) devem residir exclusivamente em variáveis de ambiente (`.env.local` e Vercel Environment Variables).
- A aplicação deve manter funcionamento completo de cadastro, listagem, filtros, simulação e persistência mesmo quando as credenciais da Meta ainda não estiverem configuradas.

## Fora do escopo

- Fluxos visuais de construtor de chatbot em árvore (nós/arestas arrastáveis).
- Envio em massa/campanhas frias não disparadas por interação do usuário (proibido pelas políticas da Meta).
- Cobrança, planos de assinatura ou multi-tenant (o sistema é de uso exclusivo da conta da usuária).
