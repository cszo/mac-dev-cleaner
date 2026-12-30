---
name: mac-dev-cleaner
description: Scan macOS for uninstalled app & AI coding tool leftovers (Application Support, Caches, home dot-directories), inspect unfamiliar directories, check listening dev ports and unified memory/Swap pressure, and safely move confirmed leftovers to macOS Trash (never rm -rf). Use when the user asks to clean up Mac disk space, find leftover app/AI IDE data, inspect listening ports, or diagnose Mac memory pressure.
---

# mac-dev-cleaner

Use `mac-dev-cleaner` (either via its **MCP Server** tools or its **zero-dependency CLI**) to audit and safely clean a macOS developer machine.

## Core Safety Rules (ALWAYS FOLLOW)

1. **Read-only first**: Start with `scan_orphaned_apps`, `inspect_directory`, `list_listening_ports`, or `get_mac_memory` before proposing any deletion.
2. **Never delete without explicit user confirmation**: Present a clear, plain-language table explaining **what** each directory is, **how much space** it uses, and your verdict (`safe` / `caution` / `keep`).
3. **Inspect unknowns before recommending**: For any large unfamiliar directory (especially `~/.*` dot-directories or items marked `caution`), call `inspect_directory` first so you can tell the user what is actually inside (e.g., preinstalled LibreOffice/Python runtimes vs. real user data).
4. **Trash only, NEVER `rm -rf`**: Only delete via `trash_leftover` (or `mac-dev-cleaner trash <path>`), which moves items to the macOS Trash via Finder so the user can always restore them.

## Available Interfaces

### Option A: MCP Tools (preferred when the `mac-dev-cleaner` MCP server is connected)
- `scan_orphaned_apps({ minMb?: 10, limit?: 30 })`
- `inspect_directory({ path, maxItems?: 12 })`
- `trash_leftover({ path })`
- `list_listening_ports({})`
- `get_mac_memory({})`

### Option B: CLI Fallback (zero-dependency Node >= 18)
```bash
npx -y mac-dev-cleaner scan --json
npx -y mac-dev-cleaner inspect "~/.zcode" --json
npx -y mac-dev-cleaner trash "/Users/<user>/.zcode"
npx -y mac-dev-cleaner ports --json
npx -y mac-dev-cleaner memory --json
```

## Recommended Workflow

1. Run `scan_orphaned_apps` (and `get_mac_memory` / `list_listening_ports` if the user also mentioned lag or memory pressure).
2. For the largest `caution` or unknown items, run `inspect_directory` to reveal their actual contents.
3. Summarize the findings to the user grouped by:
   - **Safe to Trash** (uninstalled AI IDEs like Trae/Windsurf/CodeBuddy/ZCode, updater caches)
   - **Confirm First** (CLI dot-dirs, chat caches like LarkShell, unknown tools)
4. Ask the user which items they want moved to Trash, then call `trash_leftover` only for the approved paths.
