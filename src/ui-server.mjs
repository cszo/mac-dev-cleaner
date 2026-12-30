import { execFile } from "node:child_process"
import { existsSync, readFileSync } from "node:fs"
import http from "node:http"
import os from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { promisify } from "node:util"
import { inspectDirectory, scanOrphanedApps, trashLeftover } from "./scanner.mjs"
import { getMacMemory, listListeningPorts } from "./system.mjs"

const execFileAsync = promisify(execFile)
const __dirname = path.dirname(fileURLToPath(import.meta.url))
const UI_HTML_PATH = path.resolve(__dirname, "ui.html")

function sendJson(res, status, data) {
  const body = JSON.stringify(data)
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  })
  res.end(body)
}

function isLocalOrigin(req) {
  const origin = req.headers.origin
  if (!origin) return true
  return /^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/i.test(origin)
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = ""
    req.on("data", (chunk) => {
      raw += chunk
      if (raw.length > 256 * 1024) {
        reject(new Error("Payload too large"))
      }
    })
    req.on("end", () => {
      try {
        resolve(raw ? JSON.parse(raw) : {})
      } catch {
        reject(new Error("Invalid JSON body"))
      }
    })
    req.on("error", reject)
  })
}

async function revealInFinder(targetPath) {
  const home = os.homedir()
  const resolved = path.resolve(String(targetPath || "").trim().replace(/^~\//, `${home}/`))
  if (!resolved.startsWith(home + "/") && resolved !== home) {
    throw new Error("Path must be inside home directory")
  }
  if (!existsSync(resolved)) {
    throw new Error("Path does not exist")
  }
  await execFileAsync("open", ["-R", resolved], { timeout: 3000 })
  return { ok: true }
}

async function killUserPid(pid) {
  const numPid = Number(pid)
  if (!Number.isInteger(numPid) || numPid <= 1) {
    throw new Error("Invalid PID")
  }
  if (numPid === process.pid || numPid === process.ppid) {
    throw new Error("Refused to kill mac-dev-cleaner itself")
  }
  const currentUser = os.userInfo().username
  const { stdout } = await execFileAsync("ps", ["-o", "user=,comm=", "-p", String(numPid)], {
    timeout: 2000,
  })
  const line = stdout.trim()
  if (!line) throw new Error(`Process PID ${numPid} not found`)
  const m = line.match(/^(\S+)\s+(.+)$/)
  const owner = m?.[1] || ""
  if (owner !== currentUser) {
    throw new Error(`Refused to terminate process owned by ${owner}`)
  }
  process.kill(numPid, "SIGTERM")
  return { ok: true, message: `Sent SIGTERM to PID ${numPid}` }
}

export function startUiServer({ port = 4173, openBrowser = true } = {}) {
  const html = readFileSync(UI_HTML_PATH, "utf8")

  const server = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url || "/", `http://127.0.0.1:${port}`)

      if (req.method === "GET" && url.pathname === "/") {
        res.writeHead(200, {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "no-store",
        })
        res.end(html)
        return
      }

      if (req.method === "GET" && url.pathname === "/api/memory") {
        const memory = await getMacMemory()
        sendJson(res, 200, { ok: true, memory })
        return
      }

      if (req.method === "GET" && url.pathname === "/api/ports") {
        const ports = await listListeningPorts()
        sendJson(res, 200, { ok: true, ports })
        return
      }

      if (req.method === "GET" && url.pathname === "/api/orphans") {
        const minMb = Number.parseInt(url.searchParams.get("minMb") || "10", 10) || 10
        const data = await scanOrphanedApps({ minMb, limit: 40 })
        sendJson(res, 200, { ok: true, ...data })
        return
      }

      if (req.method === "GET" && url.pathname === "/api/inspect") {
        const target = url.searchParams.get("path") || ""
        const data = await inspectDirectory(target, 15)
        sendJson(res, 200, { ok: true, ...data })
        return
      }

      if (req.method === "POST") {
        if (!isLocalOrigin(req)) {
          sendJson(res, 403, { ok: false, error: "Forbidden cross-origin request" })
          return
        }
        const body = await readJsonBody(req)

        if (url.pathname === "/api/trash") {
          const result = await trashLeftover(body.path)
          sendJson(res, 200, result)
          return
        }

        if (url.pathname === "/api/reveal") {
          const result = await revealInFinder(body.path)
          sendJson(res, 200, result)
          return
        }

        if (url.pathname === "/api/kill-port") {
          const result = await killUserPid(body.pid)
          sendJson(res, 200, result)
          return
        }
      }

      sendJson(res, 404, { ok: false, error: "Not found" })
    } catch (err) {
      sendJson(res, 400, {
        ok: false,
        error: err instanceof Error ? err.message : String(err),
      })
    }
  })

  const tryListen = (candidatePort, retriesLeft) => {
    server.once("error", (err) => {
      if (err?.code === "EADDRINUSE" && retriesLeft > 0) {
        tryListen(candidatePort + 1, retriesLeft - 1)
      } else {
        console.error(`Failed to start UI server: ${err.message}`)
        process.exit(1)
      }
    })
    server.listen(candidatePort, "127.0.0.1", () => {
      const url = `http://127.0.0.1:${candidatePort}`
      console.log(`\n  mac-dev-cleaner Web UI running at:\n  → ${url}\n  Press Ctrl+C to stop.\n`)
      if (openBrowser) {
        execFile("open", [url], () => {})
      }
    })
  }

  tryListen(port, 10)
  return server
}
