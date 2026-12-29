# Documento de Requisitos do Produto (PRD)

## Visão geral

Esta funcionalidade transforma a tela inicial (`/`) do Metas 2027 em um painel diário e semanal prático: a saudação (*"Seu espaço 2027 / Bem-vinda, Lari! Como você está hoje?"* + frase diária) sobe para o topo da página e, logo abaixo, passa a exibir **"O que tem para a semana"**, consolidando em visualização rápida tudo o que está planejado para a semana atual (aulas, treinos, eventos, gravações e compromissos).

Para alimentar essa visão semanal, o modal do Calendário (na área **Conteúdo**) é expandido para funcionar também como **Agenda geral**: ao adicionar ou editar um item em qualquer dia, a usuária escolhe o **Tipo** (`Conteúdo`, `Rotina / Saúde`, `Evento` ou `Pessoal / Lembrete`) além de horário opcional, descrição e status. Assim, um único calendário centraliza gravações, academia, natação, eventos e lembretes, refletindo automaticamente a semana atual na tela inicial.

## Objetivos

- Posicionar a mensagem de boas-vindas e a frase diária no topo da tela inicial, aproveitando o espaço principal para a agenda da semana.
- Permitir cadastrar no calendário não apenas conteúdos de redes sociais, mas também rotinas/treinos, eventos e lembretes pessoais por meio de um seletor de **Tipo**.
- Exibir na tela inicial a lista organizada dos 7 dias da semana atual (ou dos compromissos da semana) em modo visualização, sem duplicar fluxos de edição.

## Histórias de usuário

- **US1:** Como usuária, quero abrir a tela inicial e ver imediatamente minha saudação do dia no topo e o resumo do que tenho para fazer nesta semana logo abaixo.
- **US2:** Como usuária, quero abrir um dia no calendário, escolher o tipo do compromisso (`Conteúdo`, `Rotina / Saúde`, `Evento` ou `Pessoal / Lembrete`), informar horário opcional e salvar para usar o calendário como minha agenda completa.
- **US3:** Como usuária, quero diferenciar visualmente na grade do calendário e na visão da semana o que é gravação/conteúdo, treino/rotina (ex.: natação, academia), evento ou lembrete.

## Principais funcionalidades

### 1. Seletor de Tipo e Horário no Modal do Calendário
Expande o formulário de criação/edição no calendário (`ContentItemForm` / `DayContentModal`) para suportar diferentes tipos de compromisso além de conteúdo.

- **RF1:** O formulário do modal do dia deve incluir o campo **Tipo** com as opções:
  - `Conteúdo` (padrão, mantendo plataformas e valor R$ de publi)
  - `Rotina / Saúde` (ex.: natação, academia)
  - `Evento` (ex.: evento X, reunião, meetup)
  - `Pessoal / Lembrete`
- **RF2:** O formulário deve permitir informar um **Horário** opcional (ex.: `07:00`, `19:30`) para facilitar a organização da agenda diária e semanal.
- **RF3:** Quando o tipo selecionado não for `Conteúdo`, os campos específicos de redes sociais (plataformas e valor de publi) podem ficar ocultos ou recolhidos para manter o formulário limpo e rápido de preencher.
- **RF4:** Cada item exibido na célula do calendário e no modal deve mostrar uma etiqueta/cor discreta indicando seu tipo (além do status e horário, se informado).

### 2. Tela Inicial (`/`) com Saudação no Topo + "O que tem para a semana"
Reorganiza `OverviewGrid.tsx` para exibir o cabeçalho de boas-vindas no topo e a agenda da semana atual logo abaixo, em modo visualização.

- **RF5:** A saudação (`Seu espaço 2027`, `Bem-vinda, Lari! Como você está hoje?`, frase diária) deve ser posicionada no topo da tela inicial (sem centralização vertical ocupando a tela toda).
- **RF6:** Logo abaixo da saudação, deve ser exibida a seção **"O que tem para a semana"** mostrando o intervalo da semana atual (Domingo a Sábado) e os itens agendados para cada dia da semana, ordenados por dia e horário.
- **RF7:** A visão da semana na tela inicial é **somente leitura** (para adicionar ou editar, a usuária utiliza o calendário, podendo haver um link discreto para abrir o Calendário se desejar).

### 3. Retrocompatibilidade
- **RF8:** Itens já salvos anteriormente no `localStorage` sem os campos `type` ou `time` devem ser tratados automaticamente como `type: "conteudo"` e `time: ""` sem perda de dados.

## Critérios de aceitação

- **CA-01 (RF5, RF6, RF7):** Dado que a usuária acessa `/`, quando a página carrega, então vê a saudação e frase diária no topo e a seção **"O que tem para a semana"** logo abaixo em modo visualização.
- **CA-02 (RF1, RF2, RF3):** Dado que o modal de um dia está aberto no calendário, quando a usuária escolhe o tipo `Rotina / Saúde` (ex.: "Aula de natação"), informa horário `07:00` e salva, então o item é salvo com o tipo e horário corretos sem exigir seleção de plataformas de redes sociais.
- **CA-03 (RF4, RF6):** Dado que existem itens cadastrados para datas dentro da semana atual (de diferentes tipos: `Conteúdo`, `Rotina / Saúde`, `Evento`, `Pessoal / Lembrete`), quando a usuária acessa `/`, então esses itens aparecem agrupados na seção **"O que tem para a semana"** com seu tipo, horário e status.
- **CA-04 (RF8):** Dado que já existem conteúdos salvos no `localStorage` antes desta atualização, quando a usuária abre o calendário ou a tela inicial, então todos os itens antigos carregam normalmente como `Conteúdo`.

## Experiência do usuário

- **Visual limpo na tela inicial:** cada dia da semana mostra a data/dia da semana (ex.: `Seg · 28/12`) e os compromissos daquele dia em badges/linhas legíveis; dias sem compromissos ficam discretos ou indicam "Livre".
- **Etiquetas de tipo distintas:** `Conteúdo` (roxo/índigo ou neutro), `Rotina / Saúde` (verde/teal), `Evento` (azul), `Pessoal / Lembrete` (âmbar/cinza).
- **Acessibilidade:** labels associados aos novos campos (`Tipo`, `Horário`), contraste adequado e estrutura semântica de cabeçalhos.

## Restrições técnicas de alto nível

- Persistência local no `localStorage` compartilhando a mesma chave `metas2027:content-calendar:v1` para que o Calendário e a tela inicial leiam a mesma fonte de dados.
- Nenhuma quebra de compatibilidade com itens já existentes no `localStorage`.

## Fora do escopo

- Edição ou criação direta de compromissos dentro da tela inicial (a criação/edição permanece centralizada no Calendário).
- Notificações push ou sincronização com Google Calendar nesta etapa.
