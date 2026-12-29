# Documento de Requisitos do Produto (PRD)

## Visão geral

A área **GEG** (`/areas/geg`, dentro do grupo **Comunidades & Eventos**) centraliza a atuação como **Líder GEG Certificado** em duas frentes complementares dentro de uma interface com duas abas: **"Primeiros passos (Checklist)"** e **"Eventos (Mini Notion)"**. O objetivo é transformar o longo e-mail de boas-vindas do programa Champions em um checklist acionável com links oficiais sempre à mão, ao mesmo tempo em que oferece um espaço estilo mini Notion para planejar e conduzir os eventos locais do GEG.

Na primeira aba, a usuária acompanha seu progresso inicial (certificado, NDA, Community Hub, Portal dos Líderes, selos/identidade visual, solicitação de site e Move-In Sheet do GEG Global), podendo marcar o que já concluiu, registrar anotações e adicionar tarefas extras. Na segunda aba, gerencia seus próprios eventos em páginas detalhadas contendo data/horário, formato, status, link/local, checklist interno de preparação e pauta/anotações livres, com persistência local no navegador e estrutura tabular pronta para futura integração com banco ou planilha.

## Objetivos

- Reunir em um só lugar todos os links, formulários, diretrizes e contatos oficiais de onboarding de Líder GEG Certificado.
- Permitir o acompanhamento visual do progresso de onboarding (`X de Y concluídos`) sem perder nenhuma pendência.
- Disponibilizar um "Mini Notion de Eventos" para planejar eventos do GEG do rascunho até a realização.
- Ativar a aba **GEG** no menu lateral (que hoje está desativada como "em breve") com persistência local imediata.

## Histórias de usuário

- **US1:** Como Líder GEG Certificado, quero abrir a área **GEG** e ver um checklist com todos os próximos passos do e-mail oficial e seus respectivos links para executar cada etapa sem precisar procurar o e-mail novamente.
- **US2:** Como Líder GEG Certificado, quero marcar as etapas concluídas, escrever anotações (ex.: data em que solicitei o site ou enviei o NDA) e adicionar novas tarefas personalizadas ao meu checklist.
- **US3:** Como organizadora do GEG, quero criar páginas de eventos em um "Mini Notion" para planejar pauta, data, formato (`Online`, `Presencial`, `Híbrido`), status (`Ideia`, `Planejando`, `Divulgado`, `Realizado`), link/local e um checklist interno para cada encontro.
- **US4:** Como organizadora do GEG, quero abrir qualquer evento existente para editar suas anotações e marcar tarefas internas conforme o evento avança.

## Principais funcionalidades

### 1. Navegação da Área GEG (`/areas/geg`) com Duas Abas
Substitui o placeholder da rota `/areas/geg` por um workspace dedicado com duas sub-abas: **Primeiros passos (Checklist)** e **Eventos (Mini Notion)**, além de habilitar o item **GEG** no menu lateral (`Sidebar`).

- **RF1:** A rota `/areas/geg` deve exibir o cabeçalho da área GEG e alternar entre as abas **Primeiros passos (Checklist)** e **Eventos (Mini Notion)**.
- **RF2:** O item **GEG** no menu lateral deve passar a ser um link ativo (`/areas/geg`).

### 2. Aba "Primeiros passos (Checklist)" — Onboarding Líder GEG Certificado
Exibe barra de progresso, cartões/itens interativos pré-carregados com as etapas oficiais, contatos úteis e possibilidade de adicionar novos itens e anotações.

- **RF3:** O checklist inicial deve vir pré-populado com os 7 passos oficiais do onboarding, cada um com título, descrição resumida, botão/link externo quando aplicável, checkbox de conclusão e campo de anotação pessoal:
  1. **Ver e baixar certificado de Líder GEG Certificado** — Link: `https://www.gfe-applications.com/geg-leader-certificate` (acessar com o e-mail da inscrição).
  2. **Assinar / confirmar NDA (Acordo de Confidencialidade)** — Verificar se já possui NDA com o Google ou aguardar envio em até 7 dias úteis após aprovação (necessário para Champions Hub e Activity App).
  3. **Cadastrar-se no Community Hub (Certified GEG Leader Hub)** — Link: `https://www.googleforeducommunity.com/` (clicar em *Certified GEG Leader Hub* e solicitar participação).
  4. **Acessar o Portal dos Líderes GEG** — Link: `https://sites.google.com/google.com/gegleaderportal/home` (acesso liberado nos primeiros dias após aprovação).
  5. **Criar logotipo e selos do GEG seguindo diretrizes da marca** — Link: `https://sites.google.com/google.com/gegleaderportal/getting-started/brand-guidelines` (fazer cópia dos modelos e não alterar fonte/tamanho/cor do texto).
  6. **Solicitar o site oficial e selos digitais do GEG** — Link do formulário: `https://docs.google.com/forms/d/e/1FAIpQLSdG7n9WUmbubx1Cza-fegv4CyEoLKaJ72pG_OQMgpGH6fHZHw/viewform?usp=header`.
  7. **Preparar Move-In Sheet do grupo no GEG Global** — Link (cria cópia): `https://docs.google.com/document/d/15R9nX_NsVqV2ccJ7Y2blM70rZ-s-l68xQMNIdZ4teB0/copy` e aguardar contato de **Sabina Hussaini** (`sabinahussaini@google.com`).
- **RF4:** Deve exibir um bloco discreto de **Contatos úteis** (`sabinahussaini@google.com` para o grupo no GEG Global e `gfe-communities@google.com` para dúvidas gerais).
- **RF5:** A usuária deve poder marcar/desmarcar qualquer passo, editar anotações em cada passo, adicionar novas tarefas personalizadas ao checklist e remover tarefas personalizadas (ou todas).

### 3. Aba "Eventos (Mini Notion)" — Páginas de Eventos do GEG
Permite criar, listar, filtrar por status e abrir páginas completas de eventos do GEG no estilo de um mini Notion.

- **RF6:** A aba de Eventos deve listar os eventos cadastrados (com filtro opcional por status: `Todos`, `Ideia`, `Planejando`, `Divulgado`, `Realizado`) e oferecer botão **"Novo evento"**.
- **RF7:** Cada evento funciona como uma página editável contendo:
  - **Título do evento** (obrigatório)
  - **Data e horário**
  - **Formato** (`Online`, `Presencial`, `Híbrido`)
  - **Status** (`Ideia`, `Planejando`, `Divulgado`, `Realizado`)
  - **Local ou Link da reunião/inscrição**
  - **Checklist interno do evento** (adicionar/marcar/remover subtarefas do evento, ex.: *Criar arte*, *Abrir formulário*, *Enviar lembrete*)
  - **Pauta e Anotações livres** (editor de texto amplo para roteiro, palestrantes, tópicos e links)
- **RF8:** A usuária deve poder excluir um evento quando necessário.

### 4. Persistência Local
- **RF9:** Tanto o estado do checklist de onboarding quanto as páginas de eventos devem ser persistidos automaticamente no `localStorage`, sobrevivendo a recarregamentos da página.

## Critérios de aceitação

- **CA-01 (RF1, RF2):** Dado que a usuária acessa o aplicativo, quando clica em **GEG** no menu lateral, então navega para `/areas/geg` e visualiza as abas **Primeiros passos (Checklist)** e **Eventos (Mini Notion)**.
- **CA-02 (RF3, RF4, RF5, RF9):** Dado que a usuária está na aba **Primeiros passos**, quando visualiza a lista, então encontra os 7 passos oficiais com seus links clicáveis, consegue marcar um item como concluído, adicionar uma anotação ou criar uma tarefa extra, e tudo permanece salvo após recarregar a página.
- **CA-03 (RF6, RF7, RF9):** Dado que a usuária está na aba **Eventos**, quando cria um novo evento com título, data, formato, status, local/link, subtarefas no checklist e pauta, então o evento aparece na listagem, pode ser reaberto para edição e persiste após recarregar a página.
- **CA-04 (RF7, RF8):** Dado um evento aberto, quando a usuária altera seu status, marca uma subtarefa interna ou exclui o evento, então a interface e o armazenamento local refletem a atualização imediatamente.

## Experiência do usuário

- **Checklist prático e sem atrito:** links externos abrem em nova aba (`target="_blank" rel="noopener noreferrer"`), com indicação visual clara de item concluído (riscado sutil + badge/check) e barra de progresso no topo.
- **Mini Notion limpo:** ao clicar em um evento na lista (ou criar um novo), abre a visão de página do evento (em painel/modal amplo ou visão master-detail) com propriedades estruturadas no topo (data, formato, status, link/local) e área confortável embaixo para checklist e anotações livres — exatamente como no Notion.
- **Acessibilidade:** suporte a teclado, labels em todos os campos, `aria-selected` nas abas e `role="dialog"` caso use modal para edição.

## Restrições técnicas de alto nível

- **Persistência local nesta etapa:** salvar em `localStorage` com modelos planos e serializáveis, prontos para futura migração para banco de dados ou planilha única multi-abas.
- **Preservação integral dos links oficiais:** todas as URLs e e-mails fornecidos pela usuária devem ser mantidos exatamente como informados.

## Fora do escopo

- Integração automática com Google Calendar, Meetup, Sympla ou envio automático de e-mails.
- Sincronização externa com banco de dados ou Google Planilhas nesta etapa.
