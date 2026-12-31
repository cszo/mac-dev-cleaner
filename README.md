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

**Find files left behind by uninstalled Mac apps, check memory usage, and see which processes are listening on a port.**

```bash
npx mac-dev-cleaner ui
```

Requires Node.js 18 or later. No global install is needed. The command opens a local dashboard in your browser. The scan is read-only. Press `Ctrl+C` to stop the server.

![mac-dev-cleaner dashboard](./docs/demo-en.gif)

[Static screenshot](./docs/screenshot-ui-en.jpg) · [Dashboard](#dashboard) · [CLI](#cli) · [MCP and Agent Skill](#mcp-and-agent-skill) · [FAQ](#faq)

## Why this tool exists

Moving an app to the Trash can leave behind tools, extensions, and caches it downloaded. ZCode, for example, stores bundled tools under `~/.zcode`. The folder name alone tells you little about what’s inside or whether you still need it.

`mac-dev-cleaner` lists these folders by size. Select **Inspect** to see which files take up the most space, or open the folder in Finder. Once you’ve checked the contents, you can move the folder to the Trash.

## Dashboard

| Tab | Usage |
| --- | --- |
| **Leftovers** | Search by app name and switch to **Detailed** to see folder paths and cleanup recommendations. |
| **Memory & Swap** | Check how much memory apps, the system, and cached files use, and how much data is in swap. |
| **Ports** | Enter a port number such as `3000` to see which project is using it, how long it has been running, and its memory usage. |

To specify a port and open the page manually, run `npx mac-dev-cleaner ui --port=4173 --no-open`.

The demo uses sample project names and process data in the Ports tab. The dashboard supports English, Simplified Chinese, and light and dark themes.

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
