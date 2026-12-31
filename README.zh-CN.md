# mac-dev-cleaner

[English](./README.md) · **简体中文**

[![npm version](https://img.shields.io/npm/v/mac-dev-cleaner?style=flat-square)](https://www.npmjs.com/package/mac-dev-cleaner)
[![MIT](https://img.shields.io/badge/license-MIT-blue?style=flat-square)](./LICENSE)

`mac-dev-cleaner` 是一款 macOS 开发工具，用于扫描应用卸载后可能遗留的目录、查询监听 TCP 端口的进程，以及查看内存和交换空间的使用情况。

工具提供本地 Web 界面和命令行接口，也可通过 MCP 接入 AI 助手。

## 快速开始

需要 macOS 和 Node.js 18 或更高版本。

```bash
npx mac-dev-cleaner ui
```

命令会启动本地服务并在浏览器中打开面板。初始扫描为只读操作。在终端按 `Ctrl+C` 可停止服务。

如需指定端口并禁用浏览器自动启动，可运行 `npx mac-dev-cleaner ui --port=4173 --no-open`。

![拆解 ZCode 目录，切换深色模式，查看交换空间并筛选监听端口](./docs/demo-zh.gif)

[静态截图](./docs/screenshot-ui.jpg) · [本地面板](#本地面板) · [命令行](#命令行) · [接入 AI 助手](#接入-ai-助手) · [常见问题](#常见问题)

## 本地面板

| 标签页 | 功能 |
| --- | --- |
| **卸载残留** | 点击条形图查看目录内容。在「详细」视图中查看路径和识别依据，或在 Finder 中打开目录。 |
| **内存与 Swap** | 查看活跃应用、系统内存、压缩内存、文件缓存和交换空间的占用情况。 |
| **监听端口** | 按端口号、项目名或 PID 搜索。在「详细」视图中查看进程运行时长和常驻内存。 |

面板支持中英文和深浅色切换。动图中的端口页使用示例项目名和进程数据。

**操作说明**

- 「可放心删」和「先确认」是基于规则的分类。扫描总量包含可能仍在使用的配置和数据。请核对目录内容，面板会在二次确认后通过 Finder 将目录移入废纸篓。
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

通过 **MCP**，助手可以调用扫描、拆解等工具。**Agent Skill** 则告诉助手何时检查目录、如何征求清理授权，也可以配合命令行单独使用。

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
