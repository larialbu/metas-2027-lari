# Especificação técnica

## Resumo

A área **GEG** (`/areas/geg`) substitui o placeholder atual por `GegAreaWorkspace`, estruturado em duas abas: **Primeiros passos (Checklist)** e **Eventos (Mini Notion)**. Todo o estado (passos de onboarding pré-carregados com links oficiais + tarefas extras + páginas de eventos com propriedades e checklist interno) é persistido localmente no `localStorage` por meio de funções puras em `src/lib/geg-storage.ts`, mantendo contratos planos e serializáveis prontos para futura migração para banco de dados ou Google Planilhas.

## Arquitetura do sistema

### Visão dos componentes

- **`src/config/areas.ts`** (modificado): inclui `"geg"` em `ENABLED_AREA_SLUGS` para ativar o link **GEG** no menu lateral.
- **`src/app/areas/[slug]/page.tsx`** (modificado): renderiza `GegAreaWorkspace` quando `area.slug === "geg"`.
- **`src/types/geg.ts`** (novo): define `GegChecklistItem`, `GegEventFormat` (`"online" | "presencial" | "hibrido"`), `GegEventStatus` (`"ideia" | "planejando" | "divulgado" | "realizado"`), `GegEventSubtask` e `GegEventPage`.
- **`src/lib/geg-storage.ts`** (novo): seed dos 7 passos oficiais de Líder GEG Certificado (`createDefaultGegChecklist`), `loadGegChecklist`, `saveGegChecklist`, `loadGegEvents`, `upsertGegEvent`, `deleteGegEvent`.
- **`src/components/geg/GegChecklistView.tsx`** (novo): barra de progresso, lista de passos oficiais com links clicáveis, toggle de concluído, campo de anotações inline e adição/remoção de tarefas extras + bloco de contatos úteis.
- **`src/components/geg/GegEventsView.tsx`** (novo): lista de eventos com filtro por status, botão **"Novo evento"** e editor estilo mini Notion (propriedades no topo: Título, Data/Hora, Formato, Status, Local/Link; checklist interno de subtarefas e editor amplo de Pauta/Anotações).
- **`src/components/geg/GegAreaWorkspace.tsx`** (novo): cabeçalho da área GEG + navegação entre as abas **Primeiros passos (Checklist)** e **Eventos (Mini Notion)**.

## Design de implementação

### Modelos de dados

#### `GegChecklistItem`
| Campo      | Tipo      | Obrigatório | Descrição                                       |
| ---------- | --------- | ----------- | ----------------------------------------------- |
| `id`       | `string`  | sim         | Identificador único                             |
| `title`    | `string`  | sim         | Título da etapa                                 |
| `description` | `string` | sim        | Orientação resumida do passo                    |
| `url`      | `string`  | não         | Link oficial associado (quando houver)          |
| `urlLabel` | `string`  | não         | Rótulo do botão/link                            |
| `completed`| `boolean` | sim         | Estado de conclusão                             |
| `notes`    | `string`  | sim         | Anotação pessoal da usuária                     |
| `isCustom` | `boolean` | sim         | `true` para tarefas adicionadas pela usuária    |

#### `GegEventPage`
| Campo        | Tipo               | Obrigatório | Descrição                                         |
| ------------ | ------------------ | ----------- | ------------------------------------------------- |
| `id`         | `string`           | sim         | Identificador único                               |
| `title`      | `string`           | sim         | Título do evento                                  |
| `dateTime`   | `string`           | sim         | Data e horário (ex.: `2027-03-20T19:00` ou texto) |
| `format`     | `GegEventFormat`   | sim         | `"online"` \| `"presencial"` \| `"hibrido"`       |
| `status`     | `GegEventStatus`   | sim         | `"ideia"` \| `"planejando"` \| `"divulgado"` \| `"realizado"` |
| `locationOrLink` | `string`       | sim         | Endereço presencial ou URL da chamada/inscrição   |
| `subtasks`   | `GegEventSubtask[]`| sim         | Checklist interno do evento                       |
| `notes`      | `string`           | sim         | Pauta e anotações livres                          |
| `updatedAt`  | `string`           | sim         | Timestamp ISO 8601                                |

## Abordagem de testes

### Testes de unidade
- `TU-13`: `loadGegChecklist` carrega os 7 passos oficiais e persiste marcação/anotações/itens extras.
- `TU-14`: `upsertGegEvent` e `deleteGegEvent` criam, atualizam subtarefas e removem eventos no `localStorage`.

### Testes de integração
- `TI-07`: `GegAreaWorkspace` alterna entre Checklist e Eventos, marca passo oficial, cria evento no mini Notion com subtarefa e persiste.

### Testes E2E
- `E2E-07`: Acessa GEG pela sidebar, marca etapa do checklist, cria evento e valida persistência após reload.

## Conformidade com o AGENTS.md e as rules

Leitura confirmada de `AGENTS.md` e `.agents/rules/project-rules.md`.
