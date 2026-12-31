<h1 align="center">mac-dev-cleaner</h1>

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

<p align="center">
  <strong>一行命令，无需安装，整包仅 ~40 KB。</strong><br />
  一键揪出 Mac 卸载应用与 AI 编程工具留下的十几个 GB 残留，顺带透视统一内存 / Swap 与监听端口，原生内置 <strong>MCP Server</strong> 与 <strong>Agent Skill</strong>。
</p>

<p align="center">
  <a href="#方式一本地可视化面板">本地面板</a> ·
  <a href="#方式二mcp-serverai-联动推荐">MCP Server</a> ·
  <a href="#方式三agent-skill">Agent Skill</a> ·
  <a href="#方式四命令行-cli">命令行</a> ·
  <a href="#常见问题">常见问题</a>
</p>

```bash
npx mac-dev-cleaner ui
```

> 需 Node.js 18+，不用下 `.dmg`、不用常驻后台、无需全局安装。仅在 `127.0.0.1` 运行且默认只读扫描，用完按 `Ctrl+C` 零痕迹退出。

<p align="center">
  <img src="https://raw.githubusercontent.com/cszo/mac-dev-cleaner/main/docs/demo-zh.gif?v=2" alt="mac-dev-cleaner 本地面板演示" width="100%" />
</p>

<p align="center">
  <sub>想看静态高清图？<a href="./docs/screenshot-ui.jpg">查看完整界面截图</a></sub>
</p>

---

## 为什么做这个工具？

现在的 AI 编程工具（Trae、Windsurf、CodeBuddy、ZCode、Cursor 等）安装包看着不大，但启动后常会在 `~/.<tool>` 和 `~/Library/Application Support/` 里偷偷塞入 **1–3 GB** 的预装运行时（Python、LibreOffice、Chromium、Pandoc、插件扩展等）。在 macOS 上把 `.app` 拖进废纸篓只会删掉软件本体，这几个 GB 会一直躺在硬盘里。

为了清掉这些残留，如果还要再装一个动辄几百 MB、常驻后台甚至弹订阅收费的清理 App，**清理工具本身反而成了电脑上新的累赘**。`mac-dev-cleaner` 反其道而行之：

- **零外部依赖**：整包仅 ~40 KB，纯 Node.js（`>= 18`）内置模块，无 `node_modules`，`npx` 秒开。
- **绝不 `rm -rf`**：内置系统与常见开发运行时保护名单，所有清理均通过 Finder 移入 macOS 废纸篓（`~/.Trash`），清空前随时可「放回原处」。
- **不用另配 AI API Key**：原生内置 **MCP Server** 和 **Agent Skill**，直接接入 Claude Code、Cursor、Codex 或 Antigravity，遇到看不懂的目录直接问你的 AI 助手。

### 与其他清理工具的对比

| 对比维度 | 商业清理软件（如 CleanMyMac） | 开源桌面端（如 Pearcleaner） | **mac-dev-cleaner** |
| --- | --- | --- | --- |
| **安装与体积** | 200+ MB `.app` 安装包 | ~20–30 MB `.app` 需安装 | **~40 KB，`npx` 零安装、用完即走** |
| **后台驻留** | 常驻菜单栏 / 后台守护进程 | 轻量，但仍需留在 `/Applications` | **0 后台驻留，关掉即零痕迹** |
| **价格** | 付费 / 年费订阅 | 免费开源 | **MIT 免费开源** |
| **AI 隐藏目录（`~/.xxx`）** | 很少覆盖 | 侧重标准 `.app` 卸载 | **重点扫描 + 原地拆解大文件** |
| **开发者视角诊断** | 无 | 无 | **原生内置内存/Swap、端口管理与 MCP / Skill** |

---

## 四种使用方式

| 使用方式 | 适用场景 | 需要额外配 API Key 吗？ |
| --- | --- | --- |
| **1. 本地可视化面板** | 一行命令打开浏览器面板（`npx mac-dev-cleaner ui`），环形图看残留、原地拆目录、看内存与端口 | **不需要**（100% 纯本地） |
| **2. MCP Server** | 接入 Claude Code / Cursor / Codex / Antigravity，用自然语言扫盘、拆目录并解读风险 | **不需要**（复用你的 AI 助手） |
| **3. Agent Skill** | 给支持 Skills 的 AI 助手装上标准安全清理工作流 | **不需要**（`npx skills add`） |
| **4. 命令行 CLI** | 终端快速查询残留、内存与端口（`scan` / `inspect` / `memory` / `ports`），支持 `--json` | **不需要** |

---

## 方式一：本地可视化面板

```bash
npx mac-dev-cleaner ui
# 可选：指定端口或不自动打开浏览器
npx mac-dev-cleaner ui --port=4173 --no-open
```

支持 **精简 / 详细** 视图切换、**浅色 / 深色** 外观切换，以及 **中文 / English** 双语。

| 标签页 | 核心功能 |
| --- | --- |
| **卸载残留** | 交互式环形占比图 + Top 5 体积排行 + 动态小 Mac 角色，支持按 **可放心删 / 先确认** 筛选、一键原地 **拆解** 大文件、Finder 打开与二次确认 **移至废纸篓**。 |
| **内存与 Swap** | 发光压力仪表盘 + 交互式拆解活跃 App、系统 Wired（含 GPU）、压缩内存、文件缓存、空闲内存与 SSD Swap。 |
| **监听端口** | 按 **研发项目 / 桌面应用** 或端口号（如 `3000`）快速搜索，查看运行时长与内存占用，一键打开本地链接或确认后释放进程。 |

> [!NOTE]
> 「可放心删」与「先确认」是基于规则的参考建议，哪怕是常见目录也可能存有你的个人配置或聊天记录，清理前建议先点「拆解」确认。「释放」端口会在二次确认后发送 `SIGTERM`，同一进程若监听了多个端口会被一并终止。

---

## 方式二：MCP Server（AI 联动推荐）

通过 stdio 接入后，AI 助手可以直接帮你在本地扫盘、拆解目录并给出清理建议。

**Claude Code**

```bash
claude mcp add mac-dev-cleaner -- npx -y mac-dev-cleaner mcp
```

**Codex CLI**

```bash
codex mcp add mac-dev-cleaner -- npx -y mac-dev-cleaner mcp
```

<details>
<summary>Cursor / Antigravity / Claude Desktop 等客户端通用 JSON 配置</summary>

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

| MCP 工具 | 用途 |
| --- | --- |
| `scan_orphaned_apps` | 按体积大小列出疑似已卸载应用的残留目录。 |
| `inspect_directory` | 查看指定目录内占用最大的文件与直接子目录。 |
| `list_listening_ports` | 列出监听中的 TCP 进程、所属项目/应用、运行时长与内存。 |
| `get_mac_memory` | 读取 macOS 统一内存与 SSD Swap 统计数据。 |
| `trash_leftover` | **将符合条件的目标移入废纸篓。** 请在客户端开启调用前审批，服务端不会再次弹窗确认。 |

---

## 方式三：Agent Skill

```bash
npx skills add cszo/mac-dev-cleaner
```

也可以手动把 [SKILL.md](./skills/mac-dev-cleaner/SKILL.md) 复制到你的 AI 助手技能目录，路径保持为 `mac-dev-cleaner/SKILL.md`。

示例提问：

> 帮我扫描 Mac 疑似残留目录，并拆解占用最大的三项：告诉我哪些像预装运行时、哪些可能包含我自己的数据，先不要删任何文件。

---

## 方式四：命令行 CLI

以下命令均为只读操作，且全部支持 `--json` 输出：

```bash
npx mac-dev-cleaner scan
npx mac-dev-cleaner scan --min-mb=50 --limit=10 --json
npx mac-dev-cleaner inspect ~/.zcode
npx mac-dev-cleaner memory
npx mac-dev-cleaner ports
```

### 目录拆解示例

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
> `npx mac-dev-cleaner trash <path>` 会直接把符合路径限制的目标移入废纸篓，**命令行不会二次确认**。执行前请务必核对完整路径；清空废纸篓前可在 Finder 中右键「放回原处」。

---

## 常见问题

**扫描会覆盖哪些位置？**

默认扫描 `~/Library/Application Support` 与 `~/Library/Caches` 下 `≥ 10 MB` 的一级子目录，以及主目录 `~` 下 `≥ 20 MB` 的一级隐藏目录，并与已安装应用、输入法、偏好设置及保护名单做比对。CLI 和 MCP 默认最多返回 30 项，Web UI 最多返回 40 项。

**每个软件都要手动加进 `known-leftovers.json` 才能扫出来吗？**

不需要。残留发现是全自动比对已安装应用和 Bundle ID 完成的；[known-leftovers.json](./rules/known-leftovers.json) 只是社区维护的「人话字典」，用来给常见开发工具补充中英文说明和风险提示。

**数据会离开本机吗？**

不会。Web UI 仅绑定 `127.0.0.1`，所有扫描均在本地完成。（`npx` 仅用于从 npm 下载运行包；若通过 MCP 接入外部 AI 助手，对应模型服务商会收到你要求分析的工具返回结果。）

---

## 参与贡献

遇到误报或想给更多常见软件补充中文/英文说明？欢迎[提交 Issue](https://github.com/cszo/mac-dev-cleaner/issues/new) 或直接给 [rules/known-leftovers.json](./rules/known-leftovers.json) 提 PR。

## 开源协议

[MIT](./LICENSE)
