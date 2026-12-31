# mac-dev-cleaner

**English** · [简体中文](./README.zh-CN.md)

[![npm version](https://img.shields.io/npm/v/mac-dev-cleaner?style=flat-square)](https://www.npmjs.com/package/mac-dev-cleaner)
[![MIT](https://img.shields.io/badge/license-MIT-blue?style=flat-square)](./LICENSE)

`mac-dev-cleaner` is a macOS utility for identifying potential leftovers from uninstalled apps, mapping listening TCP ports to processes, and monitoring memory and swap usage.

It provides a local web dashboard, a CLI, and an MCP server for AI assistants.

## Quick start

Requires macOS and Node.js 18 or later.

```bash
npx mac-dev-cleaner ui
```

The dashboard opens in your browser. The initial scan is read-only. Press `Ctrl+C` in the terminal to stop the server.

To specify a port without opening the browser, run `npx mac-dev-cleaner ui --port=4173 --no-open`.

![Inspect the ZCode folder, switch to dark mode, check swap usage and filter listening ports](./docs/demo-en.gif)

[Static screenshot](./docs/screenshot-ui-en.jpg) · [Dashboard](#dashboard) · [CLI](#cli) · [MCP and Agent Skill](#mcp-and-agent-skill) · [FAQ](#faq)

## Dashboard

| Tab | Function |
| --- | --- |
| **Leftovers** | Click a size bar to inspect a folder. Switch to **Detailed** for the path and rule explanation, or open it in Finder. |
| **Memory & Swap** | Click a colored segment to explore active, wired, compressed or cached memory. Select **SSD Swap** to see how much disk space macOS is using for swap. |
| **Ports** | Search by port, project or PID. Check uptime and resident memory in **Detailed** view, or open a local development server in your browser. |

The demo uses sample project names and process data in the Ports tab. The dashboard supports English, Simplified Chinese, and light and dark themes.

**Operation details**

- **Safe** and **Check** are rule-based suggestions. Even a known folder may contain settings or data you still need. The dashboard asks for a second click before moving a folder to Trash through Finder.
- **Kill** sends `SIGTERM` to the process after confirmation. Stopping a process can close several ports and interrupt active work.

## CLI

These commands are read-only. Replace `~/.zcode` with a directory from your own scan.

```bash
npx mac-dev-cleaner scan
npx mac-dev-cleaner scan --min-mb=50 --limit=10 --json
npx mac-dev-cleaner inspect ~/.zcode
npx mac-dev-cleaner ports
npx mac-dev-cleaner memory
```

All four commands accept `--json`.

> [!WARNING]
> `npx mac-dev-cleaner trash <path>` moves an eligible item to Trash **without a second prompt**. Check the exact path first. Use Finder’s **Put Back** while the item is still in Trash.

### Directory inspection example

`inspect` lists the largest immediate children of a directory. This example shows the tools bundled with ZCode.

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

## MCP and Agent Skill

Use **MCP** to give an assistant access to the tools. The **Agent Skill** describes when to inspect a folder and how to ask for approval. It can also use the CLI directly.

### MCP server

Choose the command for your client.

**Claude Code**

```bash
claude mcp add mac-dev-cleaner -- npx -y mac-dev-cleaner mcp
```

**Codex CLI**

```bash
codex mcp add mac-dev-cleaner -- npx -y mac-dev-cleaner mcp
```

<details>
<summary>JSON configuration for clients that support mcpServers</summary>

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

| MCP tool | Action |
| --- | --- |
| `scan_orphaned_apps` | List candidate folders by size. |
| `inspect_directory` | List the largest files and subfolders in a directory. |
| `list_listening_ports` | Identify listening TCP processes and their projects or apps. |
| `get_mac_memory` | Read memory and swap statistics. |
| `trash_leftover` | **Moves an item to Trash.** Require approval in your client before calling it. The server does not prompt again. |

### Agent Skill

```bash
npx skills add cszo/mac-dev-cleaner
```

For manual installation, copy [SKILL.md](./skills/mac-dev-cleaner/SKILL.md) into your agent’s skills directory under `mac-dev-cleaner/SKILL.md`.

> Scan my Mac and inspect the three largest candidates. Which look like bundled tools, and which might contain my own data? Leave everything in place.

## FAQ

**What does the scan cover?**

It checks direct subfolders of `~/Library/Application Support` and `~/Library/Caches` (10 MB minimum by default), plus hidden folders directly under `~` (20 MB minimum). It skips recognized app and input method names and protected directories. The CLI and MCP return up to 30 results by default, and the dashboard returns up to 40. Totals cover the results returned.

**What can go to Trash?**

The Trash action checks the path and protected names separately from the scan. It accepts direct children of the two Library locations above and eligible hidden items directly under `~`. A path passing these checks may still belong to an app you use.

**Does anything leave my Mac?**

The dashboard binds to `127.0.0.1` and the scan runs locally. `npx` may download and cache the package. The cleaner needs no API key. If you connect an AI assistant, its provider may receive tool results such as local paths and process details.

## Contributing

To report a false positive or a missing rule, [open an issue](https://github.com/cszo/mac-dev-cleaner/issues/new) or propose a change to [known-leftovers.json](./rules/known-leftovers.json). Include the app name and a redacted path.

[MIT License](./LICENSE)
