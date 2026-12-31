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

**清理 Mac 上卸载应用后留下的文件，查看内存用量，查出哪个进程占用了端口。**

```bash
npx mac-dev-cleaner ui
```

需要 Node.js 18 或更高版本，无需全局安装。运行后，浏览器会自动打开本地面板。扫描不会删除文件，按 `Ctrl+C` 可停止服务。

![mac-dev-cleaner 本地面板](./docs/demo-zh.gif)

[静态截图](./docs/screenshot-ui.jpg) · [本地面板](#本地面板) · [命令行](#命令行) · [MCP 与 Agent Skill](#接入-ai-助手) · [常见问题](#常见问题)

## 为什么做这个工具？

把应用拖进废纸篓后，它下载的工具、插件和缓存可能还留在 Mac 上。比如 ZCode 会把预装工具放在 `~/.zcode` 下，光看目录名很难知道里面有哪些文件、还需不需要保留。

`mac-dev-cleaner` 按大小列出这些目录。点「拆解」可以查看哪些文件最占空间，也可以在 Finder 里打开原目录。确认不再需要后，再把它移到废纸篓。

## 本地面板

| 标签页 | 用法 |
| --- | --- |
| **卸载残留** | 按应用名搜索，切到「详细」查看目录路径和清理建议。 |
| **内存与 Swap** | 查看应用、系统和文件缓存各占多少内存，以及多少数据已写入交换空间。 |
| **监听端口** | 输入端口号（如 `3000`），查看哪个项目占用了它、运行了多久，以及占了多少内存。 |

如需指定端口并手动打开页面，运行 `npx mac-dev-cleaner ui --port=4173 --no-open`。

面板支持中英文和深浅色切换。动图中的端口页使用示例项目名和进程数据。

- 「可放心删」和「先确认」是基于规则的分类。目录中可能仍有需要保留的配置或数据。移入废纸篓前，面板会再次请求确认。
- 「释放」会在确认后向进程发送 `SIGTERM`。一个进程可能同时监听多个端口，终止它会影响正在运行的任务。

## 命令行

以下命令均为只读操作。使用 `inspect` 时，将 `~/.zcode` 替换为目标目录。

```bash
npx mac-dev-cleaner scan
npx mac-dev-cleaner scan --min-mb=50 --limit=10 --json
npx mac-dev-cleaner inspect ~/.zcode
npx mac-dev-cleaner ports
npx mac-dev-cleaner memory
```

上述命令均支持 `--json`。

> [!WARNING]
> `npx mac-dev-cleaner trash <path>` 会直接把符合路径限制的项目移入废纸篓，**命令行不会二次确认**。请先核对完整路径。项目仍在废纸篓中时，可在 Finder 中选择「放回原处」。

### 目录检查示例

`inspect` 按大小列出指定目录中的直接子项。以下为 ZCode 预装工具目录的示例输出。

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

## 接入 AI 助手

内置的 MCP Server 让 Claude Code、Codex 等助手可以直接扫描和检查目录。Agent Skill 提供检查和清理步骤，也可以单独配合命令行使用。

### MCP 服务

根据客户端选择一种配置方式。

**Claude Code**

```bash
claude mcp add mac-dev-cleaner -- npx -y mac-dev-cleaner mcp
```

**Codex CLI**

```bash
codex mcp add mac-dev-cleaner -- npx -y mac-dev-cleaner mcp
```

<details>
<summary>支持 mcpServers 的客户端可使用这份 JSON 配置</summary>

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

| MCP 工具 | 操作 |
| --- | --- |
| `scan_orphaned_apps` | 按大小列出疑似残留目录。 |
| `inspect_directory` | 查看目录内占用最大的文件和子目录。 |
| `list_listening_ports` | 查看监听 TCP 端口的进程及其所属项目或应用。 |
| `get_mac_memory` | 读取内存与 Swap 使用情况。 |
| `trash_leftover` | **移入废纸篓。** 请在客户端要求调用前征得同意，服务端不会再次询问。 |

### Agent Skill

```bash
npx skills add cszo/mac-dev-cleaner
```

也可以手动把 [SKILL.md](./skills/mac-dev-cleaner/SKILL.md) 复制到助手的技能目录下，保留 `mac-dev-cleaner/SKILL.md` 这层结构。

> 扫描疑似残留目录，检查占用空间最大的三项，区分预装工具与可能包含用户数据的目录。仅输出分析结果，不移动文件。

## 常见问题

**扫描会查哪些位置？**

默认检查 `~/Library/Application Support` 和 `~/Library/Caches` 下至少 10 MB 的一级子目录，以及用户主目录 `~` 下至少 20 MB 的一级隐藏目录。扫描会跳过识别出的已安装应用、输入法和受保护目录。命令行与 MCP 默认最多返回 30 项，面板最多返回 40 项。总量只统计返回的结果。

**哪些路径允许移入废纸篓？**

清理时会单独检查路径和受保护名称。范围限于上述两个 Library 目录的直接子项，以及主目录下符合条件的一级隐藏项。通过路径检查的项目仍可能属于正在使用的应用。

**数据会离开本机吗？**

面板只监听 `127.0.0.1`，扫描在本机完成。`npx` 可能联网下载并缓存软件包。工具本身无需 API Key。接入 AI 助手后，助手的服务商可能收到工具返回的本地路径、进程详情等信息。

## 补充识别规则

如需报告误报或补充识别规则，请[提交 Issue](https://github.com/cszo/mac-dev-cleaner/issues/new) 或修改 [known-leftovers.json](./rules/known-leftovers.json)。请提供应用名称和脱敏后的路径。

[MIT 许可证](./LICENSE)
