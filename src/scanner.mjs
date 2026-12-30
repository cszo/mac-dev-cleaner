import { execFile } from "node:child_process"
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs"
import os from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { promisify } from "node:util"

const execFileAsync = promisify(execFile)
const __dirname = path.dirname(fileURLToPath(import.meta.url))
const RULES_PATH = path.resolve(__dirname, "..", "rules", "known-leftovers.json")

export const SAFE_SKIP = new Set([
  "apple", "comapple", "icloud", "cloudkit", "clouddocs", "differentialprivacy",
  "mobilesync", "addressbook", "calendars", "dock", "finder", "knowledge",
  "fileprovider", "callhistorydb", "callhistorytransactions", "crashreporter",
  "syncservices", "ubiquity", "cef", "google", "mozilla", "microsoft",
  "jetbrains", "adobe", "tencent", "bytedance", "alibaba", "nodejs", "npm",
  "pnpm", "yarn", "pip", "uv", "homebrew", "brew", "go", "gopls", "gobuild",
  "gomod", "rust", "rustup", "cargo", "gradle", "maven", "docker", "orbstack",
  "git", "ssh", "gnupg", "zsh", "bash", "vim", "nvim", "tmux", "gemini",
  "codex", "claude", "anthropic", "openai", "cursor", "antigravity", "agy",
  "agents", "config", "local", "cache", "caches", "npmcache", "pnpmstore",
  "bun", "deno", "nvm", "pyenv", "rbenv", "sdkman", "jenv", "m2", "ivy2",
  "sbt", "conda", "miniconda", "anaconda", "kube", "aws", "aliyun",
  "cloudflare", "wrangler", "volta", "asdf", "mise", "trash", "vscode",
  "vscodeserver", "ollama", "lmstudio", "huggingface", "modelscope", "torch",
  "tensorflow", "playwright", "puppeteer", "cypress", "electron", "nodegyp",
  "esbuild", "turbo", "next", "nuxt", "vite", "webpack", "storybook",
  "obsidian", "raycast", "alfred", "iterm2", "warp", "ghostty", "kitty",
  "alacritty", "ohmyzsh", "zinit", "p10k", "starship", "fzf", "ripgrep",
  "fd", "bat", "eza", "zoxide", "direnv", "nix", "colima", "lima", "podman",
  "rancher", "minikube", "kind", "helm", "terraform", "ansible", "vagrant",
  "virtualbox", "parallels", "vmware", "utm", "chromium", "geckodriver",
  "chromedriver", "android", "cocoapods", "carthage", "swiftpm", "xcode",
  "developer", "coreml", "metal", "siri", "spotlight", "timemachine",
  "backup", "backups", "cups", "fonts", "colorpickers", "colorsync",
  "services", "workflows", "scripts", "quicklook", "screensavers", "speech",
  "spelling", "voices", "keychains", "cookies", "httpstorages", "webkit",
  "savedapplicationstate", "preferences", "launchagents", "launchdaemons",
  "logs", "mail", "messages", "notes", "photos", "podcasts", "music", "tv",
  "books", "homekit", "health", "passkit", "accounts", "identityservices",
  "biome", "coreduet", "dmd", "duetexpertcenter", "familycircle",
  "geoservices", "homed", "locationd", "mediaanalysisd", "metadata",
  "networkserviceproxy", "opendirectory", "parsecd", "proactiveeventtracker",
  "protectedcloudstorage", "routined", "searchparty", "sharing", "suggestions",
  "trial", "voiced", "sonarlint", "chromiumbrowsersnapshots", "msplaywright",
])

export function normalizeToken(s) {
  return String(s || "")
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, "")
}

let cachedRules = null
function loadKnownRules() {
  if (cachedRules) return cachedRules
  try {
    const raw = JSON.parse(readFileSync(RULES_PATH, "utf8"))
    cachedRules = Array.isArray(raw.entries) ? raw.entries : []
  } catch {
    cachedRules = []
  }
  return cachedRules
}

export function matchKnownRule(entryName, location) {
  const clean = entryName.startsWith(".") ? entryName.slice(1) : entryName
  const norm = normalizeToken(clean)
  const lower = clean.toLowerCase()
  const rules = loadKnownRules()

  for (const rule of rules) {
    for (const pattern of rule.match || []) {
      const pNorm = normalizeToken(pattern)
      if (norm === pNorm || lower.includes(pattern.toLowerCase())) {
        return {
          known: true,
          what: rule.what || rule.whatZh,
          whatZh: rule.whatZh || rule.what,
          verdict: rule.verdict || "caution",
          reason: rule.reason || rule.reasonZh || "",
          reasonZh: rule.reasonZh || rule.reason || "",
        }
      }
    }
  }

  if (lower.includes("updater") || location === "Caches") {
    return {
      known: false,
      what: `${entryName} updater / app cache`,
      whatZh: `${entryName} 缓存 / 更新残留`,
      verdict: "safe",
      reason: "Located in Caches or updater folder; safe to clear and automatically recreated if needed.",
      reasonZh: "位于缓存或更新目录，删除不影响核心数据，需要时会自动重建。",
    }
  }
  if (location === "Home Dotdir") {
    return {
      known: false,
      what: `${entryName} hidden CLI / tool directory`,
      whatZh: `${entryName} 主目录隐藏配置 / 工具目录`,
      verdict: "caution",
      reason: "May hold CLI settings, tokens, or caches; click Inspect before trashing.",
      reasonZh: "可能是 CLI 工具的配置、登录态或本地缓存，建议先 inspect 查看内部文件再决定。",
    }
  }
  return {
    known: false,
    what: `${entryName} suspected uninstalled app data`,
    whatZh: `${entryName} 疑似已卸载应用残留`,
    verdict: "caution",
    reason: "No matching installed app or input method found; inspect contents before trashing.",
    reasonZh: "未在已安装应用或输入法中找到同名程序，建议先确认目录内容再清理。",
  }
}

export async function collectInstalledAppTokens() {
  const home = os.homedir()
  const tokens = new Set()
  const add = (s) => {
    const n = normalizeToken(s)
    if (n.length >= 2) tokens.add(n)
  }

  const scanRoots = [
    "/Applications",
    path.join(home, "Applications"),
    "/System/Applications",
    "/Library/Input Methods",
    path.join(home, "Library", "Input Methods"),
    "/Library/PreferencePanes",
    path.join(home, "Library", "PreferencePanes"),
  ]

  const bundlePaths = []
  for (const root of scanRoots) {
    if (!existsSync(root)) continue
    try {
      for (const entry of readdirSync(root)) {
        const full = path.join(root, entry)
        if (entry.endsWith(".app") || entry.endsWith(".prefPane")) {
          add(entry.replace(/\.(app|prefPane)$/i, ""))
          bundlePaths.push(full)
        } else if (!entry.startsWith(".")) {
          try {
            if (statSync(full).isDirectory()) {
              for (const sub of readdirSync(full)) {
                if (sub.endsWith(".app")) {
                  add(sub.slice(0, -4))
                  bundlePaths.push(path.join(full, sub))
                }
              }
            }
          } catch {}
        }
      }
    } catch {}
  }

  await Promise.all(
    bundlePaths.slice(0, 200).map(async (bundlePath) => {
      const plist = path.join(bundlePath, "Contents", "Info.plist")
      if (!existsSync(plist)) return
      try {
        const { stdout } = await execFileAsync(
          "defaults",
          ["read", plist, "CFBundleIdentifier"],
          { timeout: 1000 },
        )
        const id = stdout.trim()
        if (id) {
          add(id)
          for (const part of id.split(".").filter(Boolean)) {
            if (!["com", "org", "net", "io", "app", "mac", "macos", "desktop"].includes(part)) {
              add(part)
            }
          }
        }
      } catch {}
    }),
  )

  return tokens
}

function isProtectedOrInstalled(name, installedTokens) {
  const clean = name.startsWith(".") ? name.slice(1) : name
  const norm = normalizeToken(clean)
  if (!norm || norm.length < 3) return true
  if (norm.startsWith("comapple") || norm.startsWith("apple")) return true
  if (SAFE_SKIP.has(norm)) return true

  for (const tok of installedTokens) {
    if (norm === tok) return true
    if (tok.length >= 4 && norm.includes(tok)) return true
    if (norm.length >= 4 && tok.includes(norm)) return true
  }
  return false
}

export async function scanOrphanedApps({ minMb = 10, limit = 30 } = {}) {
  const home = os.homedir()
  const installedTokens = await collectInstalledAppTokens()

  const targets = [
    {
      dir: path.join(home, "Library", "Application Support"),
      location: "Application Support",
      dotOnly: false,
      minKb: Math.max(1, minMb) * 1024,
    },
    {
      dir: path.join(home, "Library", "Caches"),
      location: "Caches",
      dotOnly: false,
      minKb: Math.max(1, minMb) * 1024,
    },
    {
      dir: home,
      location: "Home Dotdir",
      dotOnly: true,
      minKb: Math.max(20, minMb) * 1024,
    },
  ]

  const candidates = []
  for (const t of targets) {
    if (!existsSync(t.dir)) continue
    try {
      for (const entry of readdirSync(t.dir)) {
        if (t.dotOnly) {
          if (!entry.startsWith(".") || entry === "." || entry === "..") continue
        } else if (entry.startsWith(".")) {
          continue
        }
        if (isProtectedOrInstalled(entry, installedTokens)) continue
        const full = path.join(t.dir, entry)
        try {
          if (!statSync(full).isDirectory()) continue
        } catch {
          continue
        }
        candidates.push({
          name: entry,
          path: full,
          displayPath: full.startsWith(home + "/") ? `~/${full.slice(home.length + 1)}` : full,
          location: t.location,
          minKb: t.minKb,
        })
      }
    } catch {}
  }

  const results = []
  const chunkSize = 12
  for (let i = 0; i < candidates.length; i += chunkSize) {
    const chunk = candidates.slice(i, i + chunkSize)
    const measured = await Promise.all(
      chunk.map(async (c) => {
        try {
          const { stdout } = await execFileAsync("du", ["-sk", c.path], { timeout: 3000 })
          const kb = Number.parseInt(stdout.trim().split(/\s+/)[0] || "0", 10) || 0
          if (kb < c.minKb) return null
          const rule = matchKnownRule(c.name, c.location)
          return {
            name: c.name,
            path: c.path,
            displayPath: c.displayPath,
            location: c.location,
            sizeMb: Math.round(kb / 1024),
            ...rule,
          }
        } catch {
          return null
        }
      }),
    )
    for (const item of measured) {
      if (item) results.push(item)
    }
  }

  const sorted = results.sort((a, b) => b.sizeMb - a.sizeMb).slice(0, limit)
  const totalMb = sorted.reduce((sum, item) => sum + item.sizeMb, 0)
  return {
    count: sorted.length,
    totalMb,
    totalGb: Number((totalMb / 1024).toFixed(2)),
    items: sorted,
  }
}

export async function inspectDirectory(targetPath, maxItems = 12) {
  const home = os.homedir()
  const resolved = path.resolve(targetPath.replace(/^~\//, `${home}/`))
  if (!existsSync(resolved)) {
    throw new Error(`Directory not found: ${resolved}`)
  }
  const st = statSync(resolved)
  if (!st.isDirectory()) {
    throw new Error(`Not a directory: ${resolved}`)
  }

  const entries = readdirSync(resolved).filter((e) => e !== "." && e !== "..")
  const measured = await Promise.all(
    entries.slice(0, 40).map(async (name) => {
      const full = path.join(resolved, name)
      try {
        const { stdout } = await execFileAsync("du", ["-sk", full], { timeout: 2500 })
        const kb = Number.parseInt(stdout.trim().split(/\s+/)[0] || "0", 10) || 0
        return {
          name,
          path: full,
          sizeMb: Number((kb / 1024).toFixed(1)),
          isDir: statSync(full).isDirectory(),
        }
      } catch {
        return null
      }
    }),
  )

  const children = measured
    .filter(Boolean)
    .sort((a, b) => b.sizeMb - a.sizeMb)
    .slice(0, maxItems)

  return {
    path: resolved,
    displayPath: resolved.startsWith(home + "/") ? `~/${resolved.slice(home.length + 1)}` : resolved,
    totalChildrenCount: entries.length,
    topChildren: children,
  }
}

export async function trashLeftover(targetPath) {
  const home = os.homedir()
  const resolved = path.resolve(String(targetPath || "").trim().replace(/^~\//, `${home}/`))
  const allowedParents = [
    path.join(home, "Library", "Application Support"),
    path.join(home, "Library", "Caches"),
    home,
  ]
  const parent = path.dirname(resolved)
  const base = path.basename(resolved)
  const isDirectChild = allowedParents.includes(parent)
  const isValidHomeDot = parent !== home || (base.startsWith(".") && base.length > 2)
  const norm = normalizeToken(base.startsWith(".") ? base.slice(1) : base)

  if (
    !targetPath ||
    !isDirectChild ||
    !isValidHomeDot ||
    !existsSync(resolved) ||
    SAFE_SKIP.has(norm) ||
    norm.startsWith("comapple") ||
    norm.startsWith("apple") ||
    /["\\\n\r]/.test(resolved)
  ) {
    throw new Error(`Refused to trash protected or disallowed path: ${resolved}`)
  }

  await execFileAsync(
    "osascript",
    ["-e", `tell application "Finder" to delete POSIX file "${resolved}"`],
    { timeout: 10000 },
  )
  return {
    ok: true,
    trashedPath: resolved,
    message: `Moved "${base}" to macOS Trash (recoverable from Trash).`,
  }
}
