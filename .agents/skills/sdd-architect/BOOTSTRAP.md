# AI-Ready Project Bootstrap

When inspecting `project_path`, create **only the missing** files/folders below. Never overwrite existing ones.

## Standard Layout
```text
AGENTS.md                 # Project invariants, stack, commands, SDD pointer
CLAUDE.md                 # Optional `@AGENTS.md` pointer for Claude Code compatibility
.agents/
  rules/
    project-rules.md      # Coding standards, testing & security guardrails
  skills/                 # Project-local skills (empty or .gitkeep)
docs/
  adr/                    # Architecture Decision Records
tasks/                    # SDD outputs from lari-sdd (tasks/prd-[slug]/)
```

## Starter `AGENTS.md`
```markdown
# AGENTS.md

## Project Overview
- **Stack:** <detected or user-specified stack>
- **Run / Test:** `<test command>` · `<lint/build command>`

## Working Rules
- Follow Spec-Driven Development (`tasks/prd-[slug]/prd.md`, `techspec.md`, `tasks.md`) before implementing features.
- Read existing code and tests before editing; verify changes by running the test suite.
- Keep secrets, API keys, and credentials out of tracked files.
- Detailed rules live in `.agents/rules/`.
```

## Starter `.agents/rules/project-rules.md`
```markdown
# Project Rules

- Prefer small, single-purpose changes tied to an approved task in `tasks/prd-[slug]/tasks.md`.
- Preserve existing comments and docstrings unrelated to your change.
- Never bypass auth, validation, or test checks; report blockers explicitly.
```
