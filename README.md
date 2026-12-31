# mac-dev-cleaner

<p align="center">
  <strong>English</strong> | <a href="./README.zh-CN.md">简体中文</a>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/mac-dev-cleaner"><img src="https://img.shields.io/npm/v/mac-dev-cleaner?style=flat-square" alt="npm version" /></a>
  <a href="https://github.com/cszo/mac-dev-cleaner/blob/main/LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue?style=flat-square" alt="MIT License" /></a>
  <img src="https://img.shields.io/badge/dependencies-0-brightgreen?style=flat-square" alt="Zero Dependencies" />
  <img src="https://img.shields.io/badge/platform-macOS-lightgrey?style=flat-square" alt="macOS" />
  <img src="https://img.shields.io/badge/MCP-ready-purple?style=flat-square" alt="MCP Ready" />
  <img src="https://img.shields.io/badge/Agent_Skill-ready-orange?style=flat-square" alt="Agent Skill Ready" />
</p>

**One command. Zero installs. ~40 KB. Instant local visual dashboard for macOS leftovers, listening ports & unified memory — plus a built-in MCP Server and Agent Skill.**

```bash
npx mac-dev-cleaner ui
```

> **Skip bloated cleaner apps.** No `.dmg` installers, no background daemons, no subscriptions, no clutter — run one line, see every gigabyte left behind by uninstalled apps & AI IDEs, clean safely to Trash, and close the tab with zero footprint left behind.

<p align="center">
  <img src="https://raw.githubusercontent.com/cszo/mac-dev-cleaner/main/docs/screenshot-ui-en.jpg" alt="mac-dev-cleaner local Web UI dashboard" width="100%" />
</p>

---

## Why This Exists

Modern AI coding tools (Trae, Windsurf, CodeBuddy, ZCode, Cursor, Qoder, etc.) ship small 100–200 MB installers, then silently download **1–3 GB** of bundled runtimes (Python, LibreOffice, Chromium, Pandoc, extensions) into `~/.<tool>` and `~/Library/Application Support/`. When you drag the `.app` to the Trash, macOS leaves those gigabytes behind forever.

`mac-dev-cleaner` solves this in the lightest possible way:
- **0 external dependencies** (~40 KB package, pure Node.js `>= 18` built-ins, instant startup).
- **Zero extra API keys required**: plug it into your existing AI coding agent (Antigravity, Claude Code, Cursor, Codex) via **MCP** or **Agent Skill** so your AI explains what every mysterious folder is before you delete anything.
- **Trash-only safety**: NEVER runs `rm -rf`. Deletions go through Finder to the macOS Trash (`~/.Trash`) and can always be restored, backed by a strict system/dev-runtime whitelist.

---

## 4 Ways to Use

| Mode | Best For | Zero Extra API Key? |
| --- | --- | --- |
| **1. Local Web UI** | One-command browser dashboard (`npx mac-dev-cleaner ui`) with visual memory bar, leftover inspector & inline confirm trash | Yes (100% offline, 0 deps) |
| **2. MCP Server** | Let Claude Code / Cursor / Antigravity / Codex scan, inspect & safely trash via natural language | Yes (uses your agent's own LLM) |
| **3. Agent Skill** | Teach any Skills-compatible AI agent the full safe inspection & cleanup workflow | Yes (`npx skills add cszo/mac-dev-cleaner`) |
| **4. CLI** | Quick terminal checks for leftovers, listening ports, and unified memory/Swap | Yes (built-in community rule base) |

---

## 1. Local Web UI (Zero-Dependency Visual Dashboard)

Launch a local-only (`127.0.0.1`) visual dashboard right in your browser — supports automatic Light/Dark mode and `EN / 中文` switching:

```bash
npx mac-dev-cleaner ui
# Optional: custom port or don't auto-open browser
npx mac-dev-cleaner ui --port=4173 --no-open
```

- **App Leftovers Tab**: Interactive SVG Donut Chart + Top 5 size bars + animated Mac mascot, **Clean / Detailed** view toggle, `Safe / Check` filter, inline **Inspect**, Finder reveal, and two-step **Move to Trash** confirmation.
- **Memory & Swap Tab**: Radial pressure gauge + interactive Unified Memory breakdown (Active, Wired, Compressed, Cached Files, Free/Inactive) + SSD Swap.
- **Listening Ports Tab**: Filter by Dev Projects / Desktop Apps, see uptime & RSS, open `localhost` ports in one click, or safely terminate idle dev processes.
- **Glassmorphism & Dark Mode**: One-click Light/Dark theme switch, `EN / 中文` toggle, animated refresh, and direct GitHub / Issue links.

---

## 2. Use as an MCP Server (Recommended)

Connect `mac-dev-cleaner` as a stdio MCP server so your AI coding assistant can scan your Mac, inspect unfamiliar folders, explain what is safe to delete, and move approved items to Trash.

### Cursor / Antigravity / Claude Desktop (`mcp.json`)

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

### Claude Code

```bash
claude mcp add mac-dev-cleaner -- npx -y mac-dev-cleaner mcp
```

### Codex CLI

```bash
codex mcp add mac-dev-cleaner -- npx -y mac-dev-cleaner mcp
```

### Exposed MCP Tools

| Tool | Description | Read-only? |
| --- | --- | --- |
| `scan_orphaned_apps` | Pearcleaner-style scan of `Application Support`, `Caches`, and `~/.*` dot-directories vs. installed apps & input methods | Yes |
| `inspect_directory` | Show the largest subdirectories/files inside any leftover folder (e.g. find 844 MB LibreOffice inside `~/.zcode`) | Yes |
| `list_listening_ports` | List active TCP listening ports with resolved project/app owner, uptime, RSS memory & shared-PID count | Yes |
| `get_mac_memory` | Unified memory breakdown: Active, Wired, Compressed, Cached Files, Free, Swap & pressure | Yes |
| `trash_leftover` | Safely move an allowed leftover directory to macOS Trash via Finder (never `rm -rf`) | Moves to Trash |

---

## 3. Use as an Agent Skill

This repository ships an official Agent Skill at [`skills/mac-dev-cleaner/SKILL.md`](./skills/mac-dev-cleaner/SKILL.md).

### Install via `skills` CLI

```bash
npx skills add cszo/mac-dev-cleaner
```

### Or Manual Install

Copy `skills/mac-dev-cleaner/SKILL.md` into your agent's global skills folder (e.g. `~/.agents/skills/mac-dev-cleaner/SKILL.md` or `~/.claude/skills/mac-dev-cleaner/SKILL.md`).

### Example Prompts to Try

- *"Scan my Mac for leftover files from uninstalled AI coding tools, inspect the unfamiliar ones, and tell me what's safe to trash."*
- *"Why is `~/.zcode` taking 1.7 GB? Inspect what's inside."*
- *"Check which local dev ports have been running for hours and how much memory/Swap my Mac is using."*

---

## 4. Use as a Standalone CLI

```bash
# Scan uninstalled app & AI tool leftovers
npx mac-dev-cleaner scan

# Custom minimum threshold (e.g. >= 50 MB) or JSON output
npx mac-dev-cleaner scan --min-mb=50 --json

# Peek inside a suspicious directory to see what's actually taking space
npx mac-dev-cleaner inspect ~/.zcode

# Safely move a confirmed leftover to macOS Trash
npx mac-dev-cleaner trash ~/.zcode

# Inspect listening TCP ports (project/app owner, uptime, RSS)
npx mac-dev-cleaner ports

# Check macOS Unified Memory, Compressed RAM, Cached Files & Swap
npx mac-dev-cleaner memory
```

### Sample Output

```text
Found 5 leftover directories (8.06 GB total):

  2.16 GB  [CHECK]  LarkShell (Application Support)
           Feishu / Lark desktop local cache & data — ~/Library/Application Support/LarkShell
  1.71 GB  [SAFE]   .zcode (Home Dotdir)
           Zhipu ZCode preinstalled runtime bundle — ~/.zcode
  1.09 GB  [SAFE]   .trae-cn (Home Dotdir)
           ByteDance Trae AI IDE leftover data & extensions — ~/.trae-cn
  1007 MB  [SAFE]   .codebuddycn (Home Dotdir)
           Tencent CodeBuddy AI IDE leftover data — ~/.codebuddycn
```

---

## Safety Guarantees

1. **Whitelist Protection**: System directories (`com.apple.*`, `iCloud`, `CloudDocs`), installed Input Methods (`/Library/Input Methods`), PreferencePanes, and core developer runtimes (`.npm`, `.pnpm`, `.cargo`, `.gradle`, `.ssh`, `.git`, `.gemini`, `.codex`, `.claude`, `.cursor`, `go-build`, etc.) are automatically skipped and blocked from deletion.
2. **Restricted Trash Scope**: `trash_leftover` only accepts direct children of `~/Library/Application Support`, `~/Library/Caches`, or hidden dot-directories directly under `~`.
3. **Always Recoverable**: Uses Finder AppleScript (`tell application "Finder" to delete POSIX file ...`) to move items to macOS Trash — never irreversible `rm -rf`.

---

## Contributing Community Rules

Know a macOS app or AI IDE that leaves hidden folders behind? Submit a PR to [`rules/known-leftovers.json`](./rules/known-leftovers.json)!

## License

[MIT](./LICENSE)
