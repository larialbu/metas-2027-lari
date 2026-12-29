# Documento de Requisitos do Produto (PRD)

## Visão geral

A funcionalidade de **Encerrar o mês** complementa o Calendário de Conteúdo da área **Criar conteúdo + grana** (`/areas/criar-conteudo-grana`), permitindo fechar o ciclo mensal de produção e acompanhar o resultado financeiro gerado pelos conteúdos/projetos. Além de adicionar um campo opcional de **valor (R$)** ao cadastro de cada conteúdo/projeto, a usuária passa a contar com um botão **"Encerrar o mês"** no cabeçalho do calendário.

Ao acionar o encerramento, um modal apresenta o balanço automático do mês (quantidade de conteúdos `Postado`, `Em andamento` e `Pendente`, além da soma dos valores registrados no período), permite decidir se itens não concluídos devem ser migrados para o mês seguinte ou mantidos no histórico, e registra o fechamento com anotações opcionais. Meses encerrados ficam protegidos em modo somente leitura para preservar o histórico, mas podem ser reabertos caso seja necessário corrigir alguma informação.

## Objetivos

- Permitir o fechamento formal de cada mês no calendário de **Criar conteúdo + grana** em um único fluxo guiado.
- Integrar a dimensão financeira ("grana") diretamente ao cadastro de conteúdos/projetos por meio de um campo de valor opcional, consolidado automaticamente no encerramento do mês.
- Evitar perda ou esquecimento de pautas não publicadas oferecendo migração opcional de itens `Pendente` e `Em andamento` para o próximo mês.
- Preservar o histórico de meses concluídos em modo somente leitura, mantendo flexibilidade de reabertura quando necessário.

## Histórias de usuário

- **US1:** Como criadora de conteúdo, quero informar um valor (R$) opcional ao adicionar ou editar um conteúdo/projeto no calendário para acompanhar quanto cada entrega gerou de receita.
- **US2:** Como criadora de conteúdo, quero clicar em **"Encerrar o mês"** no calendário para visualizar um resumo claro de tudo o que foi postado, do que ficou pendente/em andamento e do total financeiro do mês.
- **US3:** Como criadora de conteúdo, quero escolher durante o encerramento se os conteúdos ainda `Pendente` ou `Em andamento` devem permanecer no mês atual ou ser movidos para o próximo mês para não perder pautas em aberto.
- **US4:** Como criadora de conteúdo, quero que o mês encerrado fique protegido contra edições acidentais (somente leitura) com um indicador visual de fechamento e acesso ao resumo registrado.
- **US5:** Como criadora de conteúdo, quero poder clicar em **"Reabrir mês"** caso perceba que esqueci de atualizar um status ou valor após encerrar o mês.

## Principais funcionalidades

### 1. Campo de Valor (R$) no cadastro de conteúdo/projeto
Adiciona um campo numérico opcional de valor monetário ao formulário de criação/edição de conteúdo no modal do dia, exibindo o valor nos cards do dia quando preenchido.

- **RF1:** O formulário de conteúdo/projeto deve incluir um campo opcional **Valor (R$)** aceitando valores monetários positivos (ou zero/vazio quando não houver ganho associado).
- **RF2:** Quando um conteúdo possuir valor maior que zero, esse valor deve ser exibido formatado em Real (`R$`) na listagem do modal do dia.

### 2. Botão e Modal de Encerramento do Mês
Disponibiliza a ação **"Encerrar o mês"** no topo do calendário mensal (para meses ainda abertos) e exibe um modal de conferência e fechamento.

- **RF3:** O cabeçalho do calendário deve exibir o botão **"Encerrar o mês"** quando o mês visualizado estiver aberto.
- **RF4:** Ao clicar em **"Encerrar o mês"**, deve abrir um modal exibindo:
  - Mês e ano sendo encerrados;
  - Contadores por status (`Postado`, `Em andamento`, `Pendente`) e total de conteúdos do mês;
  - Soma financeira total dos conteúdos do mês (e, opcionalmente, subtotal dos marcados como `Postado` vs. total planejado);
  - Opção para escolher o destino dos itens `Pendente` e `Em andamento` (quando existirem): **Manter no histórico deste mês** ou **Mover para o próximo mês (dia 1º)**;
  - Campo opcional de **Anotações de fechamento** (observações/aprendizados do mês).
- **RF5:** Ao confirmar o encerramento, o sistema deve registrar o fechamento do mês (incluindo data/hora do fechamento, resumo e anotações) e, caso a usuária tenha escolhido mover os pendentes/em andamento, atualizar a data desses itens para o dia 1º do mês seguinte.

### 3. Proteção (Somente Leitura) e Reabertura do Mês Encerrado
Impede alterações acidentais em meses já fechados, mantendo visibilidade do resumo e opção de reabertura.

- **RF6:** Quando o mês visualizado estiver encerrado, o calendário deve exibir um banner/selo indicando **"Mês encerrado"** com o resumo financeiro/quantitativo e o botão **"Reabrir mês"**.
- **RF7:** Em um mês encerrado, não deve ser possível criar novos conteúdos nem editar ou excluir conteúdos existentes daquele mês (os botões de ação ficam ocultos ou desabilitados com aviso claro de mês encerrado).
- **RF8:** Ao clicar em **"Reabrir mês"**, o mês volta ao estado aberto, liberando novamente a criação, edição e exclusão de conteúdos e exibindo novamente o botão **"Encerrar o mês"**.

### 4. Persistência Local do Histórico de Fechamentos
Armazena os registros de meses encerrados localmente no navegador, no mesmo padrão tabular preparado para futura sincronização com Google Planilhas.

- **RF9:** Os fechamentos mensais devem ser persistidos no `localStorage` usando chave de ano/mês (`YYYY-MM`), sobrevivendo ao recarregamento da página.

## Critérios de aceitação

- **CA-01 (RF1, RF2):** Dado que o formulário de conteúdo está aberto, quando a usuária informa um valor (ex.: `500` ou `1250,50`) e salva, então o valor aparece formatado em `R$` na lista do dia e persiste após recarregar a página.
- **CA-02 (RF3, RF4):** Dado um mês aberto com conteúdos cadastrados, quando a usuária clica em **"Encerrar o mês"**, então o modal de fechamento exibe as contagens corretas por status e a soma dos valores registrados no mês.
- **CA-03 (RF5):** Dado que existem conteúdos `Pendente` ou `Em andamento` no mês e a usuária escolhe **"Mover para o próximo mês"** ao confirmar o encerramento, então esses itens passam a aparecer no dia 1º do mês seguinte e deixam de constar no mês encerrado.
- **CA-04 (RF5, RF9):** Dado que a usuária confirma o encerramento do mês e recarrega a página, quando acessa o mesmo mês novamente, então o estado de **Mês encerrado** permanece salvo.
- **CA-05 (RF6, RF7):** Dado um mês encerrado, quando a usuária abre um dia desse mês no calendário, então consegue visualizar os conteúdos normalmente, mas não consegue adicionar, editar ou excluir itens enquanto o mês estiver encerrado.
- **CA-06 (RF8):** Dado um mês encerrado, quando a usuária clica em **"Reabrir mês"**, então o bloqueio é removido e a edição/criação de conteúdos naquele mês volta a funcionar.

## Experiência do usuário

- **Fluxo previsível e seguro:** o botão **"Encerrar o mês"** fica visível na barra de controles do calendário sem poluir a grade; o modal deixa explícito o impacto da escolha sobre itens pendentes antes da confirmação.
- **Feedback claro no modo somente leitura:** ao visualizar um mês encerrado, um banner discreto no topo da grade informa a situação do mês, mostra os números consolidados (ex.: total postado e valor total em `R$`) e oferece o botão **"Reabrir mês"** e **"Ver resumo"** caso queira consultar as anotações de fechamento.
- **Acessibilidade:** o modal de fechamento segue `role="dialog"`, `aria-modal="true"`, suporte a `Esc` para cancelar e labels associados a todos os controles.

## Restrições técnicas de alto nível

- **Persistência exclusivamente local nesta etapa:** tanto os valores dos conteúdos quanto os registros de fechamento mensal (`YYYY-MM`) devem ser armazenados no `localStorage`, mantendo estrutura plana compatível com futura exportação/sincronização para Google Planilhas.
- **Retrocompatibilidade:** conteúdos já salvos no `localStorage` antes desta atualização (que não possuem o campo de valor) devem continuar carregando normalmente sem erros.

## Fora do escopo

- Sincronização com Google Planilhas ou backend externo (etapa futura).
- Exportação de relatório em PDF/CSV neste momento.
- Cadastro de despesas/custos separados ou fluxo de caixa completo fora dos conteúdos do calendário.
