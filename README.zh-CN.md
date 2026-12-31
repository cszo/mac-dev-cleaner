# mac-dev-cleaner

<p align="center">
  <a href="./README.md">English</a> | <strong>简体中文</strong>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/mac-dev-cleaner"><img src="https://img.shields.io/npm/v/mac-dev-cleaner?style=flat-square" alt="npm version" /></a>
  <a href="https://github.com/cszo/mac-dev-cleaner/blob/main/LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue?style=flat-square" alt="MIT License" /></a>
  <img src="https://img.shields.io/badge/零依赖-0_deps-brightgreen?style=flat-square" alt="Zero Dependencies" />
  <img src="https://img.shields.io/badge/平台-macOS-lightgrey?style=flat-square" alt="macOS" />
  <img src="https://img.shields.io/badge/MCP-内置支持-purple?style=flat-square" alt="MCP Ready" />
  <img src="https://img.shields.io/badge/Agent_Skill-内置支持-orange?style=flat-square" alt="Agent Skill Ready" />
</p>

**一行命令，无需安装，整包仅 ~40 KB —— 极简零依赖的 macOS 残留清理、端口透视与内存诊断面板，原生内置 MCP Server 与 Agent Skill。**

```bash
npx mac-dev-cleaner ui
```

> **告别各种臃肿的清理软件。** 不用下载 `.dmg`、不用常驻后台、不用注册付费、不留任何垃圾——终端敲一行命令，秒开本地可视化界面，一键拆解 AI 工具和已卸载软件留下的十几个 GB 残留，安全移入废纸篓，用完关掉零痕迹。

<p align="center">
  <img src="https://raw.githubusercontent.com/cszo/mac-dev-cleaner/main/docs/screenshot-ui.jpg" alt="mac-dev-cleaner 本地可视化面板截图" width="100%" />
</p>

---

## 为什么做这个工具？

现在的 AI Coding 工具（Trae、Windsurf、CodeBuddy、ZCode、Cursor、Qoder 等）安装包通常只有一两百 MB，但首次启动后会在后台往 `~/.<tool>` 和 `~/Library/Application Support/` 偷偷塞入 **1–3 GB** 的预装工具包（独立 Python、LibreOffice、Chromium、Pandoc、插件市场扩展等）。

在 macOS 上把 `.app` 拖进废纸篓**只会删掉软件本体**，这几个 GB 的“随行大礼包”会永远留在硬盘里吃灰。

`mac-dev-cleaner` 用最轻量的方式解决这个问题：
- **零外部依赖**：打包仅 ~40 KB，纯 Node.js（`>= 18`）内置模块，无 `node_modules`，`npx` 秒启动。
- **不用另配 AI API Key**：内置 **MCP Server** 和 **Agent Skill**，直接接入你正在用的 Antigravity / Claude Code / Cursor / Codex，让 AI 帮你说清楚每个看不懂的目录到底是啥、里面装了啥、能不能放心删。
- **安全第一（绝不 `rm -rf`）**：内置系统与开发工具白名单，所有清理均通过 Finder 移入 macOS 废纸篓，随时可「放回原处」还原。

---

## 四种使用方式一览

| 使用方式 | 适用场景 | 需要额外配 API Key 吗？ |
| --- | --- | --- |
| **1. 本地可视化页面（Web UI）** | 一条命令拉起浏览器面板（`npx mac-dev-cleaner ui`），可视化看残留/拆目录/看内存/管端口 | **不需要**（零依赖纯本地运行） |
| **2. MCP Server（AI 联动推荐）** | 接入 Claude Code / Cursor / Antigravity / Codex，用自然语言扫描、拆解、清理 | **不需要**（直接复用你的 AI 助手） |
| **3. Agent Skill** | 给任意支持 Skills 的 AI 助手装上标准安全清理工作流 | **不需要**（`npx skills add cszo/mac-dev-cleaner`） |
| **4. 独立 CLI** | 终端一条命令查残留、看监听端口归属、看统一内存与 Swap | **不需要**（内置社区残留规则库） |

---

## 方式一：本地可视化页面（零依赖 Web UI）

一条命令即可在浏览器打开仅限本机访问（`127.0.0.1`）的轻量可视化面板，支持自动深浅色主题与 **中文 / EN** 切换：

```bash
npx mac-dev-cleaner ui
# 可选：自定义端口或不自动打开浏览器
npx mac-dev-cleaner ui --port=4173 --no-open
```

- **已卸载应用残留**：交互式环形占用图 + Top 5 体积排行 + 动态小 Mac 角色，支持 **精简 / 详细** 视图切换、「可放心删 / 先确认」筛选、一键原地 **拆解**、Finder 打开与二次确认 **移至废纸篓**。
- **统一内存与 Swap**：发光压力仪表盘 + 交互式点击拆解活跃 App / 系统 Wired / 压缩内存 / 文件缓存 / SSD Swap 与进程 RSS 的关系。
- **监听端口**：按「研发项目 / 桌面应用」筛选，直观查看运行时长、内存占用，支持一键打开本地链接或安全释放。
- **质感体验**：磨砂玻璃界面 + 流动极光背景，支持一键切换 **深色 / 浅色** 外观、**中文 / EN** 双语、动态刷新与 GitHub / Issue 快捷入口。

---

## 方式二：作为 MCP Server 使用（AI 联动推荐）

把 `mac-dev-cleaner` 配置成 stdio MCP Server，你的 AI 助手就能直接帮你扫盘、拆目录、解读风险，并在你确认后安全移入废纸篓。

### Antigravity / Cursor / Claude Desktop（`mcp.json`）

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

### 暴露的 5 个 MCP 工具

| 工具名 | 功能说明 | 是否只读 |
| --- | --- | --- |
| `scan_orphaned_apps` | 参考 Pearcleaner 孤儿扫描：比对已安装 App 与输入法，找出 `Application Support`、`Caches` 和 `~/.*` 中的大体积残留 | 只读 |
| `inspect_directory` | 拆开查看某个疑似目录内部占用最大的子目录/文件（例如揪出 `~/.zcode` 里 844 MB 的 LibreOffice） | 只读 |
| `list_listening_ports` | 列出本机所有 TCP 监听端口，自动识别归属项目/App、已运行时长、RSS 内存、CPU 与同进程多端口数 | 只读 |
| `get_mac_memory` | 获取 macOS 统一内存拆解：活跃 App、系统 Wired、压缩内存、文件缓存、空闲与 SSD Swap 压力 | 只读 |
| `trash_leftover` | 通过 Finder 将指定残留目录移至 macOS 废纸篓（永不 `rm -rf`，可随时还原） | 移入废纸篓 |

---

## 方式三：作为 Agent Skill 安装

仓库已内置标准 Agent Skill：[`skills/mac-dev-cleaner/SKILL.md`](./skills/mac-dev-cleaner/SKILL.md)。

### 使用 `skills` CLI 一键安装

```bash
npx skills add cszo/mac-dev-cleaner
```

### 或手动安装

将 `skills/mac-dev-cleaner/SKILL.md` 复制到你的 Agent 技能目录（例如 `~/.agents/skills/mac-dev-cleaner/SKILL.md` 或 `~/.claude/skills/mac-dev-cleaner/SKILL.md`）。

### 装好后直接这样跟 AI 说

- *“帮我扫一下我这台 Mac 上已卸载 AI 工具和软件的残留目录，看不懂的帮我拆开看里面是啥，告诉我哪些可以放心移到废纸篓。”*
- *“看看 `~/.zcode` 里面到底装了什么，怎么占了 1.7 GB？”*
- *“查一下我本机现在有哪些挂了很久的本地开发端口，顺便看看内存压缩和 Swap 情况。”*

---

## 方式四：作为轻量 CLI 直接运行

```bash
# 扫描已卸载应用与 AI 工具残留（默认 >= 10 MB）
npx mac-dev-cleaner scan

# 自定义阈值（如 >= 50 MB）或输出 JSON
npx mac-dev-cleaner scan --min-mb=50 --json

# 拆开查看某个目录里面到底是谁在占空间
npx mac-dev-cleaner inspect ~/.zcode

# 安全移至 macOS 废纸篓（可随时在废纸篓还原）
npx mac-dev-cleaner trash ~/.zcode

# 查看本机监听端口（含归属项目/应用、运行时长、RSS）
npx mac-dev-cleaner ports

# 查看 Mac 统一内存、压缩内存、文件缓存与 Swap
npx mac-dev-cleaner memory
```

### 终端输出示例

```text
Found 5 leftover directories (8.06 GB total):

  2.16 GB  [CHECK]  LarkShell (Application Support)
           飞书 / Lark 桌面端本地缓存与数据 — ~/Library/Application Support/LarkShell
  1.71 GB  [SAFE]   .zcode (Home Dotdir)
           智谱 ZCode 预装工具包（含 LibreOffice/Python/Pandoc 等） — ~/.zcode
  1.09 GB  [SAFE]   .trae-cn (Home Dotdir)
           字节跳动 Trae AI IDE 残留数据与扩展 — ~/.trae-cn
  1007 MB  [SAFE]   .codebuddycn (Home Dotdir)
           腾讯 CodeBuddy AI IDE 残留插件与缓存 — ~/.codebuddycn
```

---

## 安全保障机制

1. **多重白名单保护**：自动识别并跳过 Apple 系统目录（`com.apple.*`、`iCloud`、`CloudDocs`）、已安装的输入法（`/Library/Input Methods`，避免误伤搜狗输入法等）、偏好设置面板，以及核心开发运行时（`.npm`、`.pnpm`、`.cargo`、`.gradle`、`.ssh`、`.git`、`.gemini`、`.codex`、`.claude`、`.cursor`、`go-build` 等）。
2. **严格路径校验**：`trash_leftover` 仅允许清理 `~/Library/Application Support`、`~/Library/Caches` 或 `~/` 下的直接子隐藏目录，拒绝越权路径。
3. **只进废纸篓，永不 `rm -rf`**：底层调用 macOS Finder 执行删除，误删任何目录都可以直接在废纸篓一键「放回原处」。

---

## 一起完善社区规则库

如果你发现有新的 Mac 软件或 AI IDE 卸载后会留下隐藏大目录，欢迎向 [`rules/known-leftovers.json`](./rules/known-leftovers.json) 提交 PR！

## 开源协议

[MIT](./LICENSE)
