#!/usr/bin/env node
import { startMcpServer } from "../src/mcp.mjs"
import { inspectDirectory, scanOrphanedApps, trashLeftover } from "../src/scanner.mjs"
import { getMacMemory, listListeningPorts } from "../src/system.mjs"
import { startUiServer } from "../src/ui-server.mjs"

function formatMb(mb) {
  if (mb >= 1024) return `${(mb / 1024).toFixed(2)} GB`
  return `${Math.round(mb)} MB`
}

function printHelp() {
  console.log(`mac-dev-cleaner - Lightweight macOS developer leftover scanner, port & memory inspector + MCP Server

Usage:
  mac-dev-cleaner ui [--port=4173] [--no-open]               Launch zero-dep local Web UI dashboard
  mac-dev-cleaner scan [--min-mb=10] [--limit=30] [--json]   Scan uninstalled app & AI tool leftovers
  mac-dev-cleaner inspect <path> [--json]                    Inspect top subdirectories inside a path
  mac-dev-cleaner trash <path>                               Safely move an allowed leftover to macOS Trash
  mac-dev-cleaner ports [--json]                             List listening TCP ports with owner & uptime
  mac-dev-cleaner memory [--json]                            Show unified memory, compressed RAM & Swap
  mac-dev-cleaner mcp                                        Start stdio MCP Server for AI coding agents
`)
}

async function main() {
  const args = process.argv.slice(2)
  const cmd = args[0] || "help"
  const isJson = args.includes("--json")

  if (cmd === "mcp") {
    startMcpServer()
    return
  }

  if (cmd === "ui") {
    const portArg = args.find((a) => a.startsWith("--port="))
    const port = portArg ? Number.parseInt(portArg.split("=")[1], 10) || 4173 : 4173
    const openBrowser = !args.includes("--no-open")
    startUiServer({ port, openBrowser })
    return
  }

  if (cmd === "help" || cmd === "-h" || cmd === "--help") {
    printHelp()
    return
  }

  if (cmd === "scan") {
    const minArg = args.find((a) => a.startsWith("--min-mb="))
    const limitArg = args.find((a) => a.startsWith("--limit="))
    const minMb = minArg ? Number.parseInt(minArg.split("=")[1], 10) || 10 : 10
    const limit = limitArg ? Number.parseInt(limitArg.split("=")[1], 10) || 30 : 30

    const result = await scanOrphanedApps({ minMb, limit })
    if (isJson) {
      console.log(JSON.stringify(result, null, 2))
      return
    }

    console.log(`\nFound ${result.count} leftover directories (${result.totalGb} GB total):\n`)
    for (const item of result.items) {
      const tag =
        item.verdict === "safe"
          ? "[SAFE]"
          : item.verdict === "keep"
            ? "[KEEP]"
            : "[CHECK]"
      console.log(
        `${formatMb(item.sizeMb).padStart(9)}  ${tag.padEnd(7)}  ${item.name} (${item.location})`,
      )
      console.log(`           ${item.what} — ${item.displayPath}`)
    }
    console.log(`\nTip: Run "mac-dev-cleaner inspect <path>" to peek inside, or "mac-dev-cleaner trash <path>" to move safely to Trash.\n`)
    return
  }

  if (cmd === "inspect") {
    const target = args.slice(1).find((a) => !a.startsWith("--"))
    if (!target) {
      console.error("Error: please specify a directory path.")
      process.exit(1)
    }
    const result = await inspectDirectory(target)
    if (isJson) {
      console.log(JSON.stringify(result, null, 2))
      return
    }
    console.log(`\nInspecting ${result.displayPath} (${result.totalChildrenCount} entries):\n`)
    for (const child of result.topChildren) {
      console.log(
        `${formatMb(child.sizeMb).padStart(9)}  ${child.isDir ? "[DIR] " : "[FILE]"} ${child.name}`,
      )
    }
    console.log("")
    return
  }

  if (cmd === "trash") {
    const target = args.slice(1).find((a) => !a.startsWith("--"))
    if (!target) {
      console.error("Error: please specify a directory path.")
      process.exit(1)
    }
    const result = await trashLeftover(target)
    if (isJson) {
      console.log(JSON.stringify(result, null, 2))
    } else {
      console.log(result.message)
    }
    return
  }

  if (cmd === "ports") {
    const ports = await listListeningPorts()
    if (isJson) {
      console.log(JSON.stringify(ports, null, 2))
      return
    }
    console.log(`\nListening TCP ports (${ports.length}):\n`)
    for (const p of ports) {
      console.log(
        `:${String(p.port).padEnd(6)} [${p.category.padEnd(7)}] ${p.owner} (PID ${p.pid}, up ${p.uptime || "-"}, ${p.rssMb} MB)`,
      )
    }
    console.log("")
    return
  }

  if (cmd === "memory") {
    const mem = await getMacMemory()
    if (isJson) {
      console.log(JSON.stringify(mem, null, 2))
      return
    }
    console.log(
      `\nUnified Memory: ${mem.usedGb} / ${mem.totalGb} GB (${mem.usedPct}%, pressure: ${mem.pressure})`,
    )
    console.log(
      `  Active: ${mem.activeGb}G | Wired: ${mem.wiredGb}G | Compressed: ${mem.compressedGb}G | Cached: ${mem.cachedGb}G | Swap: ${formatMb(mem.swapUsedMb)}\n`,
    )
    return
  }

  console.error(`Unknown command: ${cmd}`)
  printHelp()
  process.exit(1)
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err))
  process.exit(1)
})
