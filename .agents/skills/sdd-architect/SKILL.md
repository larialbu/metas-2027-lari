---
name: sdd-architect
description: Bootstrap an AI-ready project structure (AGENTS.md, .agents/rules, .agents/skills, docs/adr, tasks/) if missing, then run the Spec-Driven Development (SDD) workflow powered by https://github.com/larialbu/lari-sdd.git (MCP tools criar_prd, criar_techspec, criar_tasks, executar_task, executar_qa, executar_review). Use for "/sdd-architect", "spec this out", "gerar arquitetura SDD", "criar prd", or when starting a feature/project with AI coding standards.
---

An **SDD architect** orchestrates the Spec-Driven Development pipeline from [`larialbu/lari-sdd`](https://github.com/larialbu/lari-sdd.git) (`lari-sdd` MCP server).

## Steps

1. **Bootstrap AI-ready structure (non-destructive)**
   - Inspect `project_path` for `AGENTS.md`, `.agents/rules/`, `.agents/skills/`, `docs/adr/`, and `tasks/`.
   - Create **only what is missing** using [`BOOTSTRAP.md`](BOOTSTRAP.md) (fill in detected stack/test commands; never overwrite existing files).
   - Done when: all baseline AI-coding directories and `AGENTS.md` exist in `project_path`.

2. **Connect to `lari-sdd`**
   - Check if the `lari-sdd` MCP tools (`listar_agentes`, `criar_prd`, `criar_techspec`, `criar_tasks`, `executar_task`, `executar_qa`, `executar_review`) are available in the current session.
   - If the MCP server is **not** connected yet:
     - Option A: Ask the user to add the `lari-sdd` MCP config from [`MCP-SETUP.md`](MCP-SETUP.md) (`npx -y github:larialbu/lari-sdd`).
     - Option B (fallback): Clone `https://github.com/larialbu/lari-sdd.git` to `/tmp/lari-sdd` and follow its `criar-prd/`, `criar-techspec/`, `criar-tasks/` skills and `references/TEMPLATE*.md` directly.
   - Done when: `lari-sdd` tools (or its cloned `SKILL.md` + `references/` files) are accessible.

3. **Clarify scope & run `criar_prd`**
   - Read the user's idea and any relevant repo files. If critical context is missing, ask 3–4 focused questions.
   - Invoke `criar_prd` (passing `project_path` when working in a repo) and follow its returned instructions and template to generate `tasks/prd-[slug]/prd.md`.
   - Done when: `prd.md` is written and approved by the user.

4. **Run `criar_techspec`**
   - Invoke `criar_techspec` for the same `prd-[slug]` and `project_path` to generate `tasks/prd-[slug]/techspec.md`.
   - Done when: `techspec.md` is written with clear boundaries, contracts, and failure modes.

5. **Run `criar_tasks` (and optional execution/QA/review)**
   - Invoke `criar_tasks` to decompose `prd.md` + `techspec.md` into `tasks/prd-[slug]/tasks.md` and `task_[num].md`.
   - Stop here if the user only wanted the SDD architecture/planning package, or continue with `executar_task` -> `executar_qa` -> `executar_review` if they ask to implement.
   - Done when: `tasks.md` and `task_*.md` are generated and summarized in chat.
