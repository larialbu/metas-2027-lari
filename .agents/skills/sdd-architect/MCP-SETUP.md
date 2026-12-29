# Connecting `lari-sdd` MCP

`sdd-architect` delegates to the **lari-sdd** MCP server ([github.com/larialbu/lari-sdd](https://github.com/larialbu/lari-sdd.git)).

## Option 1: Direct via GitHub (`npx`)
Add to your MCP client configuration (Antigravity, Cursor, Claude Code, VS Code):

```json
{
  "mcpServers": {
    "lari-sdd": {
      "command": "npx",
      "args": ["-y", "github:larialbu/lari-sdd"]
    }
  }
}
```

## Option 2: Local Clone
```sh
git clone https://github.com/larialbu/lari-sdd.git
cd lari-sdd
npm install
```

Then configure:
```json
{
  "mcpServers": {
    "lari-sdd": {
      "command": "node",
      "args": ["/ABSOLUTE/PATH/TO/lari-sdd/src/index.js"]
    }
  }
}
```

## Available `lari-sdd` Tools
- `listar_agentes` — lists all SDD agents, arguments, and templates
- `criar_prd` — generates `tasks/prd-[slug]/prd.md`
- `criar_techspec` — generates `tasks/prd-[slug]/techspec.md`
- `criar_tasks` — decomposes into `tasks.md` and `task_[num].md`
- `executar_task` — implements the next pending task
- `executar_qa` — validates and generates `qa.md`
- `executar_review` — reviews compliance and generates `codereview.md`
