# Especificação técnica

## Resumo

A funcionalidade estende o modelo `ContentItem` (`metas2027:content-calendar:v1`) com os campos opcionais `type` (`"conteudo" | "rotina" | "evento" | "lembrete"`) e `time` (`HH:MM`), permitindo que o modal do Calendário funcione também como **Agenda geral**. Na tela inicial (`/`), `OverviewGrid.tsx` passa a posicionar a saudação e a frase diária no topo da página e renderiza logo abaixo a seção **"O que tem para a semana"**, lendo os itens do `localStorage` agrupados pelos 7 dias da semana atual (Domingo a Sábado) em modo visualização.

## Arquitetura do sistema

### Visão dos componentes

- **`src/types/content-calendar.ts`** (modificado): adiciona `CalendarItemType` (`"conteudo" | "rotina" | "evento" | "lembrete"`), `CALENDAR_ITEM_TYPES` e estende `ContentItem` com `type?: CalendarItemType` e `time?: string`.
- **`src/lib/calendar-utils.ts`** (modificado): adiciona `getWeekDays(referenceDate?: Date)` retornando os 7 dias da semana atual (Domingo a Sábado) com `isoDate`, `weekdayShort`, `dayMonthLabel` e `isToday`.
- **`src/lib/content-calendar-storage.ts`** (modificado): garante normalização retrocompatível de `type` (padrão `"conteudo"`) e `time` (`""`) em `isValidContentItem` e `upsertContentItem`.
- **`src/components/content-calendar/status-styles.ts`** (modificado): adiciona `ITEM_TYPE_META` com rótulo e estilo de badge para cada `CalendarItemType`.
- **`src/components/content-calendar/ContentItemForm.tsx`** (modificado): adiciona seletor de **Tipo** e campo **Horário** opcional, ocultando plataformas e valor de publi quando `type !== "conteudo"`.
- **`src/components/content-calendar/DayContentModal.tsx`** (modificado): exibe badge de tipo e horário nos cards do dia.
- **`src/components/OverviewGrid.tsx`** (modificado): move saudação + frase diária para o topo e renderiza abaixo **"O que tem para a semana"** (somente leitura, ordenado por dia e horário, com atalho discreto para abrir o Calendário).

## Abordagem de testes

- `TU-17`: `getWeekDays` retorna os 7 dias da semana atual (Domingo a Sábado) com `isToday` correto.
- `TU-18`: `ContentItemForm` permite escolher `Rotina / Saúde` + horário sem exigir plataformas de redes sociais.
- `TI-10`: `OverviewGrid` exibe saudação no topo e lista corretamente os compromissos da semana atual com tipo e horário.

## Conformidade com o AGENTS.md e as rules

Leitura confirmada de `AGENTS.md` e `.agents/rules/project-rules.md`.
