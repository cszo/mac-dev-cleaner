# mac-dev-cleaner

**Zero-dependency macOS developer disk leftover scanner, port inspector & memory analyzer — built for the AI Coding era, with a built-in MCP Server & Agent Skill.**

Modern AI coding tools (Trae, Windsurf, CodeBuddy, ZCode, Cursor, etc.) ship small 100–200 MB installers, then silently download **1–3 GB** of bundled runtimes (Python, LibreOffice, Chromium, Pandoc, extensions) into `~/.<tool>` and `~/Library/Application Support/`. When you drag the `.app` to the Trash, those gigabytes stay behind forever.

`mac-dev-cleaner` finds them in seconds, lets **your existing AI coding agent** (Antigravity, Claude Code, Cursor, Codex) inspect and explain every folder **with zero extra API keys**, and only moves confirmed items to the macOS Trash.

---

## Features

- **Zero dependencies**: Pure Node.js (`>= 18`) built-ins only — instant startup, no `node_modules` bloat.
- **Pearcleaner-style Orphaned App Scanner**: Compares `~/Library/Application Support`, `~/Library/Caches`, and `~/.*` dot-directories against installed apps, Input Methods, and PreferencePanes.
- **Deep Directory Inspector (`inspect`)**: Peeks inside unfamiliar leftovers so you (or your AI agent) can see *why* `~/.zcode` is 1.7 GB (e.g. 844 MB LibreOffice + 567 MB Python).
- **Safe by Design**: Built-in protection whitelist (Apple/system/dev runtimes) + **Trash-only deletion** via Finder (`osascript`) — never `rm -rf`.
- **Port & Memory Diagnostics**: Lists listening TCP ports with resolved project/app owner, uptime & RSS, plus macOS unified memory breakdown (Active, Wired, Compressed, Cached Files, Swap).
- **Built-in Stdio MCP Server + Agent Skill**: Plug directly into Antigravity, Claude Code, Cursor, or Codex — use the AI brain you already pay for, no extra API key required!

---

## Quick Start (CLI)

```bash
# Scan uninstalled app & AI tool leftovers
npx mac-dev-cleaner scan

# Inspect what's inside a suspicious folder
npx mac-dev-cleaner inspect ~/.zcode

# Safely move a confirmed leftover to macOS Trash
npx mac-dev-cleaner trash ~/.zcode

# Inspect listening ports (with owner, uptime, RSS)
npx mac-dev-cleaner ports

# Check macOS unified memory, compressed RAM & Swap
npx mac-dev-cleaner memory
```

Add `--json` to any command for structured output.

---

## Use as an MCP Server (Zero Extra API Key!)

Add to your MCP config (Antigravity, Claude Desktop, Cursor, Claude Code, Codex):

```json
{
  "mcpServers": {
    "mac-dev-cleaner": {
      "command": "npx",
      "args": ["-y", "mac-dev-cleaner", "mcp"]
    }
  }
}
```

Or run locally from a cloned repo:

```json
{
  "mcpServers": {
    "mac-dev-cleaner": {
      "command": "node",
      "args": ["/path/to/mac-dev-cleaner/bin/mac-dev-cleaner.mjs", "mcp"]
    }
  }
}
```

### Exposed MCP Tools
| Tool | Description |
| --- | --- |
| `scan_orphaned_apps` | Scan uninstalled app & AI tool leftovers with community rules |
| `inspect_directory` | Show top subdirectories/files inside a candidate folder |
| `trash_leftover` | Safely move an allowed leftover to macOS Trash via Finder |
| `list_listening_ports` | List active TCP ports with project/app owner, uptime & RSS |
| `get_mac_memory` | Unified memory breakdown (Active / Wired / Compressed / Cached / Swap) |

---

## Use as an Agent Skill

Copy `skills/mac-dev-cleaner/SKILL.md` into your agent's skills directory (e.g. `~/.agents/skills/mac-dev-cleaner/SKILL.md`), or install via `npx skills add cszo/mac-dev-cleaner`.

Then simply ask your AI coding agent:
> "Scan my Mac for leftover files from uninstalled AI tools, explain what each one is, and tell me what's safe to trash."

---

## Contributing Community Rules

Know a popular macOS app or AI tool that leaves hidden folders behind? Submit a PR to `rules/known-leftovers.json`!

## License

MIT
