import { execFile } from "node:child_process"
import os from "node:os"
import { promisify } from "node:util"

const execFileAsync = promisify(execFile)

function parsePsElapsedSeconds(raw) {
  const trimmed = String(raw || "").trim()
  if (!trimmed) return 0
  let days = 0
  let timePart = trimmed
  const dashIdx = trimmed.indexOf("-")
  if (dashIdx !== -1) {
    days = Number.parseInt(trimmed.slice(0, dashIdx), 10) || 0
    timePart = trimmed.slice(dashIdx + 1)
  }
  const parts = timePart.split(":").map((n) => Number.parseInt(n, 10) || 0)
  let hours = 0
  let minutes = 0
  let seconds = 0
  if (parts.length === 3) [hours, minutes, seconds] = parts
  else if (parts.length === 2) [minutes, seconds] = parts
  else if (parts.length === 1) seconds = parts[0]
  return Math.max(0, days * 86400 + hours * 3600 + minutes * 60 + seconds)
}

function formatUptime(sec) {
  if (sec <= 0) return ""
  const d = Math.floor(sec / 86400)
  const h = Math.floor((sec % 86400) / 3600)
  const m = Math.floor((sec % 3600) / 60)
  if (d > 0) return h > 0 ? `${d}d ${h}h` : `${d}d`
  if (h > 0) return m > 0 ? `${h}h ${m}m` : `${h}h`
  if (m > 0) return `${m}m`
  return `${sec}s`
}

export async function getMacMemory() {
  const totalBytes = os.totalmem()
  const totalGb = Number((totalBytes / 1024 ** 3).toFixed(1))

  let activeGb = 0
  let wiredGb = 0
  let compressedGb = 0
  let cachedGb = 0
  let usedBytes = totalBytes - os.freemem()

  try {
    const { stdout } = await execFileAsync("vm_stat", [], { timeout: 2500 })
    const pageMatch = stdout.match(/page size of (\d+) bytes/)
    const pageSize = pageMatch ? Number.parseInt(pageMatch[1], 10) : 16384
    const readPages = (label) => {
      const m = stdout.match(new RegExp(`${label}:\\s+(\\d+)`))
      return m ? Number.parseInt(m[1], 10) : 0
    }
    const active = readPages("Pages active")
    const wired = readPages("Pages wired down")
    const compressed = readPages("Pages occupied by compressor")
    const fileBacked = readPages("File-backed pages")
    const purgeable = readPages("Pages purgeable")
    activeGb = Number(((active * pageSize) / 1024 ** 3).toFixed(1))
    wiredGb = Number(((wired * pageSize) / 1024 ** 3).toFixed(1))
    compressedGb = Number(((compressed * pageSize) / 1024 ** 3).toFixed(1))
    cachedGb = Number((((fileBacked + purgeable) * pageSize) / 1024 ** 3).toFixed(1))
    const computed = (active + wired + compressed) * pageSize
    if (computed > 0 && computed <= totalBytes) usedBytes = computed
  } catch {}

  let swapUsedMb = 0
  let swapTotalMb = 0
  try {
    const { stdout } = await execFileAsync("sysctl", ["-n", "vm.swapusage"], { timeout: 2000 })
    const usedMatch = stdout.match(/used = ([\d.]+)([MG])/)
    const totalMatch = stdout.match(/total = ([\d.]+)([MG])/)
    if (usedMatch) {
      const v = Number.parseFloat(usedMatch[1])
      swapUsedMb = Math.round(usedMatch[2] === "G" ? v * 1024 : v)
    }
    if (totalMatch) {
      const v = Number.parseFloat(totalMatch[1])
      swapTotalMb = Math.round(totalMatch[2] === "G" ? v * 1024 : v)
    }
  } catch {}

  const usedGb = Number((usedBytes / 1024 ** 3).toFixed(1))
  const freeGb = Number(Math.max(0, totalGb - usedGb).toFixed(1))
  const usedPct = Math.min(100, Math.round((usedBytes / totalBytes) * 100))
  const pressure =
    usedPct >= 88 || swapUsedMb >= 4096
      ? "critical"
      : usedPct >= 75 || swapUsedMb >= 1536
        ? "warn"
        : "normal"

  return {
    totalGb,
    usedGb,
    usedPct,
    activeGb,
    wiredGb,
    compressedGb,
    cachedGb,
    freeGb,
    swapUsedMb,
    swapTotalMb,
    pressure,
  }
}

export async function listListeningPorts() {
  const { stdout } = await execFileAsync("lsof", ["-iTCP", "-sTCP:LISTEN", "-n", "-P"], {
    timeout: 3000,
    maxBuffer: 4 * 1024 * 1024,
  })
  const map = new Map()
  for (const line of stdout.split("\n").slice(1)) {
    const parts = line.trim().split(/\s+/)
    if (parts.length < 9) continue
    const command = parts[0]
    const pid = Number.parseInt(parts[1], 10)
    const nameCol = parts[8] || ""
    const m = nameCol.match(/^(.*):(\d+)$/)
    if (!pid || !m) continue
    const bindAddress = (m[1] || "*").replace(/^\[|\]$/g, "")
    const port = Number.parseInt(m[2], 10)
    const key = `${port}:${pid}`
    if (!map.has(key)) {
      map.set(key, { port, pid, command, bindAddress, cwd: "", owner: command, category: "system" })
    }
  }

  const items = Array.from(map.values()).sort((a, b) => a.port - b.port)
  const pidCounts = new Map()
  for (const item of items) pidCounts.set(item.pid, (pidCounts.get(item.pid) || 0) + 1)

  const uniquePids = Array.from(new Set(items.map((i) => i.pid))).slice(0, 60)
  if (uniquePids.length > 0) {
    const pidArg = uniquePids.join(",")
    const [cwdRes, psRes] = await Promise.all([
      execFileAsync("lsof", ["-a", "-p", pidArg, "-d", "cwd", "-Fn"], { timeout: 2500 }).catch(() => null),
      execFileAsync("ps", ["-p", pidArg, "-o", "pid=,rss=,%cpu=,etime=,args="], {
        timeout: 2500,
        maxBuffer: 2 * 1024 * 1024,
      }).catch(() => null),
    ])

    const pidToCwd = new Map()
    if (cwdRes?.stdout) {
      let curPid = 0
      for (const l of cwdRes.stdout.split("\n")) {
        if (l.startsWith("p")) curPid = Number.parseInt(l.slice(1), 10) || 0
        else if (l.startsWith("n") && curPid) pidToCwd.set(curPid, l.slice(1))
      }
    }

    const pidToMeta = new Map()
    if (psRes?.stdout) {
      for (const rawLine of psRes.stdout.split("\n")) {
        const m = rawLine.trim().match(/^(\d+)\s+(\d+)\s+([\d.]+)\s+(\S+)\s+(.+)$/)
        if (m) {
          const p = Number.parseInt(m[1], 10)
          if (p) {
            pidToMeta.set(p, {
              rssMb: Math.round(((Number.parseInt(m[2], 10) || 0) / 1024) * 10) / 10,
              cpuPct: Math.round((Number.parseFloat(m[3]) || 0) * 10) / 10,
              uptimeSeconds: parsePsElapsedSeconds(m[4]),
              args: m[5].trim(),
            })
          }
        }
      }
    }

    const home = os.homedir()
    for (const item of items) {
      const rawCwd = pidToCwd.get(item.pid) || ""
      item.cwd = rawCwd.startsWith(home + "/") ? `~/${rawCwd.slice(home.length + 1)}` : rawCwd
      const meta = pidToMeta.get(item.pid)
      const args = meta?.args || item.command
      item.rssMb = meta?.rssMb || 0
      item.cpuPct = meta?.cpuPct || 0
      item.uptimeSeconds = meta?.uptimeSeconds || 0
      item.uptime = formatUptime(item.uptimeSeconds)
      item.sharedPortsCount = pidCounts.get(item.pid) || 1
      item.fullCommand = args.length > 220 ? `${args.slice(0, 220)}…` : args

      const appMatch = args.match(/(?:^|\/)(?:Applications|Users\/[^/]+\/Applications)\/([^/]+)\.app\//)
      if (appMatch) {
        item.category = "app"
        item.owner = appMatch[1].trim()
      } else if (
        /^(node|next-server|python|python3|uvicorn|go|java|deno|bun|vite|ruby|php)/.test(
          item.command.toLowerCase(),
        )
      ) {
        item.category = "project"
        const cwdParts = item.cwd.replace(/^~\//, "").split("/").filter(Boolean)
        item.owner = cwdParts.length >= 2 ? `${cwdParts.at(-2)}/${cwdParts.at(-1)}` : item.command
      }
    }
  }

  return items
}
