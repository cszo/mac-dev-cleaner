<h1 align="center">mac-dev-cleaner</h1>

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

<p align="center">
  <strong>One command. Zero installs. ~40 KB.</strong><br />
  Spot hidden gigabytes left behind by uninstalled Mac apps &amp; AI IDEs, inspect Unified Memory &amp; Swap, and manage listening dev ports — with a built-in <strong>MCP Server</strong> and <strong>Agent Skill</strong>.
</p>

<p align="center">
  <a href="#1-local-web-ui">Web UI</a> ·
  <a href="#2-mcp-server">MCP Server</a> ·
  <a href="#3-agent-skill">Agent Skill</a> ·
  <a href="#4-cli">CLI</a> ·
  <a href="#faq">FAQ</a>
</p>

```bash
npx mac-dev-cleaner ui
```

> Requires Node.js 18+. No `.dmg`, no background daemon, no global install. Scanning is read-only and stays on `127.0.0.1` — press `Ctrl+C` to exit with zero footprint.

<p align="center">
  <img src="https://raw.githubusercontent.com/cszo/mac-dev-cleaner/main/docs/demo-en.gif?v=2" alt="mac-dev-cleaner local Web UI demo" width="100%" />
</p>

<p align="center">
  <sub>Prefer a static view? <a href="./docs/screenshot-ui-en.jpg">View full-resolution screenshot</a></sub>
</p>

---

## Why This Exists

Modern AI coding tools (Trae, Windsurf, CodeBuddy, ZCode, Cursor, etc.) ship compact installers, then quietly download **1–3 GB** of bundled runtimes (Python, LibreOffice, Chromium, Pandoc, extensions) into `~/.<tool>` and `~/Library/Application Support/`. Dragging the `.app` to Trash removes the app bundle, while those gigabytes stay behind.

Installing a 200+ MB cleaner app with background daemons and subscription popups just to remove leftover files turns the cleaner itself into another piece of bloat. `mac-dev-cleaner` takes the opposite approach:

- **Zero external dependencies**: ~40 KB package built purely on Node.js (`>= 18`) built-ins.
- **Trash-only safety**: Never runs `rm -rf`. Deletions go through Finder to macOS Trash (`~/.Trash`) so you can always **Put Back**, guarded by a built-in system & dev-runtime protection list.
- **No extra API key needed**: Plug the built-in **MCP Server** or **Agent Skill** into Claude Code, Cursor, Codex, or Antigravity so your existing AI assistant can inspect unfamiliar folders before you delete anything.

### How It Compares

| Dimension | Commercial Cleaners (e.g. CleanMyMac) | Open-Source Desktop Apps (e.g. Pearcleaner) | **mac-dev-cleaner** |
| --- | --- | --- | --- |
| **Install & Footprint** | 200+ MB `.app` installer | ~20–30 MB `.app` install | **~40 KB, zero install via `npx`** |
| **Background Daemons** | Menu bar agents / background services | Lightweight, still lives in `/Applications` | **Zero daemons — close tab, zero trace** |
| **Pricing** | Paid / annual subscription | Free & open source | **MIT free & open source** |
| **Hidden AI Dotdirs (`~/.xxx`)** | Rarely covered | Focused on standard `.app` uninstalls | **First-class scan + inline folder inspector** |
| **Developer Diagnostics** | None | None | **Built-in Memory/Swap, Ports, MCP & Skill** |

---

## 4 Ways to Use

| Mode | Best For | Extra API Key? |
| --- | --- | --- |
| **1. Local Web UI** | Interactive browser dashboard (`npx mac-dev-cleaner ui`) with donut chart, inline folder inspector, memory gauge & port manager | None (100% local) |
| **2. MCP Server** | Ask Claude Code / Cursor / Codex / Antigravity to scan, inspect & explain leftovers in natural language | None (uses your agent) |
| **3. Agent Skill** | Give any Skills-compatible coding agent a safe inspection & cleanup workflow | None (`npx skills add`) |
| **4. CLI** | Fast, scriptable terminal commands (`scan`, `inspect`, `memory`, `ports`) with `--json` output | None |

---

## 1. Local Web UI

```bash
npx mac-dev-cleaner ui
# Optional: custom port or skip auto-opening the browser
npx mac-dev-cleaner ui --port=4173 --no-open
```

Supports **Clean / Detailed** view density, **Light / Dark** themes, and **English / 简体中文** switching.

| Tab | What You Can Do |
| --- | --- |
| **Leftovers** | Visual Donut Chart & Top 5 offenders, filter by **Safe / Check**, click **Inspect** to expand largest subfolders inline, reveal in Finder, or **Move to Trash** with two-step confirmation. |
| **Memory & Swap** | Radial pressure gauge + interactive breakdown of Active, Wired (incl. GPU), Compressed, Cached Files, Free RAM, and SSD Swap. |
| **Ports** | Filter listening TCP ports by **Projects / Apps** or port number (e.g. `3000`), inspect uptime & RSS memory, open `localhost` in one click, or terminate after confirmation. |

> [!NOTE]
> **Safe** and **Check** are rule-based suggestions — even a recognized folder may still hold settings or chat history you want to keep. Always inspect before trashing. **Kill** sends `SIGTERM` after confirmation and may close multiple ports owned by the same process.

---

## 2. MCP Server

Connect `mac-dev-cleaner` over stdio so your AI coding assistant can inspect unfamiliar directories and explain what is safe to remove.

**Claude Code**

```bash
claude mcp add mac-dev-cleaner -- npx -y mac-dev-cleaner mcp
```

**Codex CLI**

```bash
codex mcp add mac-dev-cleaner -- npx -y mac-dev-cleaner mcp
```

<details>
<summary>JSON config for Cursor, Antigravity, Claude Desktop, and other MCP clients</summary>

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

</details>

| MCP Tool | Purpose |
| --- | --- |
| `scan_orphaned_apps` | List suspected leftover directories sorted by size. |
| `inspect_directory` | Show the largest files and immediate subfolders inside a directory. |
| `list_listening_ports` | Identify listening TCP processes, working directories, uptime, and RSS. |
| `get_mac_memory` | Read macOS Unified Memory and SSD Swap statistics. |
| `trash_leftover` | **Moves an eligible path to Trash.** Require explicit user approval in your client before calling; the server does not prompt again. |

---

## 3. Agent Skill

```bash
npx skills add cszo/mac-dev-cleaner
```

Or copy [SKILL.md](./skills/mac-dev-cleaner/SKILL.md) into your agent's skills folder as `mac-dev-cleaner/SKILL.md`.

Example prompt:

> Scan my Mac and inspect the three largest leftover candidates. Tell me which look like bundled runtimes and which might contain my own data — leave everything untouched for now.

---

## 4. CLI

All inspection commands are read-only and support `--json`:

```bash
npx mac-dev-cleaner scan
npx mac-dev-cleaner scan --min-mb=50 --limit=10 --json
npx mac-dev-cleaner inspect ~/.zcode
npx mac-dev-cleaner memory
npx mac-dev-cleaner ports
```

### Example: inspecting a hidden AI tool directory

```bash
npx mac-dev-cleaner inspect ~/.zcode/preinstalled-tools/production/tools
```

```text
Inspecting ~/.zcode/preinstalled-tools/production/tools (5 entries):

   844 MB  [DIR]  libreoffice
   567 MB  [DIR]  python
   173 MB  [DIR]  pandoc
    79 MB  [DIR]  poppler
    11 MB  [DIR]  qpdf
```

> [!WARNING]
> `npx mac-dev-cleaner trash <path>` moves an eligible path to Trash **without a second confirmation prompt**. Verify the exact path first. While the item remains in Trash, you can restore it via Finder's **Put Back**.

---

## FAQ

**What does the scan cover?**

It scans direct children of `~/Library/Application Support` and `~/Library/Caches` (default `>= 10 MB`) plus hidden dot-directories directly under `~` (`>= 20 MB`), comparing them against installed apps, input methods, preference panes, and a protected system/dev-runtime list. CLI & MCP return up to 30 entries by default; the Web UI returns up to 40.

**Do I need to manually maintain `known-leftovers.json` for every app?**

No. Orphan discovery is automatic based on installed apps and Bundle IDs. [known-leftovers.json](./rules/known-leftovers.json) is an optional community dictionary that adds human-readable descriptions and risk hints for common developer tools.

**Does anything leave my Mac?**

No. The Web UI binds strictly to `127.0.0.1` and all scanning runs locally. (`npx` only fetches the package from npm; if you connect an AI assistant via MCP, that assistant's provider receives the tool output you ask it to analyze.)

---

## Contributing

Found a false positive or want to add a helpful description for another dev tool? [Open an issue](https://github.com/cszo/mac-dev-cleaner/issues/new) or submit a PR to [rules/known-leftovers.json](./rules/known-leftovers.json).

## License

[MIT](./LICENSE)
