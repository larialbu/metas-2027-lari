# sdd-architect

Bootstraps an AI-ready repository structure (`AGENTS.md`, `.agents/rules/`, `.agents/skills/`, `docs/adr/`, `tasks/`) when missing, then orchestrates the Spec-Driven Development (SDD) workflow powered by [`larialbu/lari-sdd`](https://github.com/larialbu/lari-sdd.git) (`lari-sdd` MCP server) to generate `prd.md`, `techspec.md`, and `tasks.md` before coding.

## Usage

Ask your agent:

```txt
/sdd-architect I want to build an autonomous support triage agent that reads tickets, checks Notion docs, and drafts replies
```

Or in Portuguese:

```txt
Gerar arquitetura SDD para um agente de triagem de suporte usando o lari-sdd
```

## Requirements

- Recommended: `lari-sdd` MCP server configured (`npx -y github:larialbu/lari-sdd`). See [`MCP-SETUP.md`](MCP-SETUP.md).
- Fallback: `git` access to clone `https://github.com/larialbu/lari-sdd.git` and follow its `SKILL.md` templates directly.

## Example

**Input:** "I want an agent that reviews PRs for security issues."

**Output in `tasks/prd-pr-security-reviewer/`:**
- `prd.md` (via `criar_prd`)
- `techspec.md` (via `criar_techspec`)
- `tasks.md` + `task_1.md..task_n.md` (via `criar_tasks`)
