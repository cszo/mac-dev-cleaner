import readline from "node:readline"
import { inspectDirectory, scanOrphanedApps, trashLeftover } from "./scanner.mjs"
import { getMacMemory, listListeningPorts } from "./system.mjs"

const SERVER_INFO = {
  name: "mac-dev-cleaner",
  version: "0.1.0",
}

const TOOLS = [
  {
    name: "scan_orphaned_apps",
    description:
      "Scan macOS Application Support, Caches, and home dot-directories for leftover files from uninstalled apps and AI coding tools (Pearcleaner-style). Read-only and safe.",
    inputSchema: {
      type: "object",
      properties: {
        minMb: {
          type: "number",
          description: "Minimum directory size in MB to include (default 10).",
        },
        limit: {
          type: "number",
          description: "Maximum number of leftover directories to return (default 30).",
        },
      },
    },
  },
  {
    name: "inspect_directory",
    description:
      "Inspect the top largest subdirectories and files inside a leftover directory so you can explain exactly what is taking up space (e.g. preinstalled Python/LibreOffice/extensions).",
    inputSchema: {
      type: "object",
      properties: {
        path: {
          type: "string",
          description: "Absolute or ~/ path to inspect.",
        },
        maxItems: {
          type: "number",
          description: "Max top child entries to return (default 12).",
        },
      },
      required: ["path"],
    },
  },
  {
    name: "trash_leftover",
    description:
      "Safely move an allowed uninstalled-app leftover directory to the macOS Trash via Finder (NEVER rm -rf; always recoverable from Trash). ALWAYS confirm with the user before calling this tool.",
    inputSchema: {
      type: "object",
      properties: {
        path: {
          type: "string",
          description: "Exact path of the leftover directory to move to macOS Trash.",
        },
      },
      required: ["path"],
    },
  },
  {
    name: "list_listening_ports",
    description:
      "List active TCP listening ports on this Mac with resolved project/app owner, uptime, RSS memory, CPU%, and shared-PID port counts.",
    inputSchema: {
      type: "object",
      properties: {},
    },
  },
  {
    name: "get_mac_memory",
    description:
      "Get macOS unified memory breakdown (Active, Wired, Compressed, Cached Files, Free, Swap, pressure level).",
    inputSchema: {
      type: "object",
      properties: {},
    },
  },
]

function writeJsonRpc(msg) {
  process.stdout.write(`${JSON.stringify(msg)}\n`)
}

async function handleToolCall(name, args = {}) {
  switch (name) {
    case "scan_orphaned_apps":
      return await scanOrphanedApps({
        minMb: typeof args.minMb === "number" ? args.minMb : 10,
        limit: typeof args.limit === "number" ? args.limit : 30,
      })
    case "inspect_directory":
      return await inspectDirectory(String(args.path || ""), typeof args.maxItems === "number" ? args.maxItems : 12)
    case "trash_leftover":
      return await trashLeftover(String(args.path || ""))
    case "list_listening_ports":
      return await listListeningPorts()
    case "get_mac_memory":
      return await getMacMemory()
    default:
      throw new Error(`Unknown tool: ${name}`)
  }
}

export function startMcpServer() {
  const rl = readline.createInterface({
    input: process.stdin,
    crlfDelay: Infinity,
  })

  rl.on("line", async (line) => {
    const trimmed = line.trim()
    if (!trimmed) return
    let req
    try {
      req = JSON.parse(trimmed)
    } catch {
      return
    }

    const { id, method, params } = req
    // Notifications have no id and require no response
    if (id === undefined || id === null) return

    try {
      if (method === "initialize") {
        writeJsonRpc({
          jsonrpc: "2.0",
          id,
          result: {
            protocolVersion: params?.protocolVersion || "2024-11-05",
            capabilities: { tools: {} },
            serverInfo: SERVER_INFO,
          },
        })
        return
      }

      if (method === "ping") {
        writeJsonRpc({ jsonrpc: "2.0", id, result: {} })
        return
      }

      if (method === "tools/list") {
        writeJsonRpc({
          jsonrpc: "2.0",
          id,
          result: { tools: TOOLS },
        })
        return
      }

      if (method === "tools/call") {
        const toolName = params?.name
        const toolArgs = params?.arguments || {}
        const data = await handleToolCall(toolName, toolArgs)
        writeJsonRpc({
          jsonrpc: "2.0",
          id,
          result: {
            content: [
              {
                type: "text",
                text: JSON.stringify(data, null, 2),
              },
            ],
          },
        })
        return
      }

      writeJsonRpc({
        jsonrpc: "2.0",
        id,
        error: { code: -32601, message: `Method not found: ${method}` },
      })
    } catch (err) {
      writeJsonRpc({
        jsonrpc: "2.0",
        id,
        result: {
          isError: true,
          content: [
            {
              type: "text",
              text: err instanceof Error ? err.message : String(err),
            },
          ],
        },
      })
    }
  })
}
