# mac-dev-cleaner

[English](./README.md) · **简体中文**

[![npm version](https://img.shields.io/npm/v/mac-dev-cleaner?style=flat-square)](https://www.npmjs.com/package/mac-dev-cleaner)
[![npm downloads](https://img.shields.io/npm/dm/mac-dev-cleaner?style=flat-square)](https://www.npmjs.com/package/mac-dev-cleaner)
[![GitHub stars](https://img.shields.io/github/stars/cszo/mac-dev-cleaner?style=flat-square)](https://github.com/cszo/mac-dev-cleaner/stargazers)
[![MIT](https://img.shields.io/badge/license-MIT-blue?style=flat-square)](./LICENSE)

**编程工具都卸了，怎么还留着一套办公软件？** 我在 Mac 的一个隐藏目录里，找到了占用 **844 MB 的 LibreOffice**。

用一个本地面板查看卸载残留、查找占用端口的进程，也能看内存和 Swap 用了多少。

**macOS · Node.js 18+ · 零外部依赖 · npm 压缩包约 40 KB（v0.2.2）**

```bash
npx mac-dev-cleaner ui
```

浏览器会自动打开面板。首次扫描只读取信息，不会移动文件。用完回到终端按 **Ctrl+C** 停止服务。

![拆解 ZCode 目录，切换深色模式，查看交换空间并筛选监听端口](./docs/demo-zh.gif)

[静态截图](./docs/screenshot-ui.jpg) · [本地面板](#本地面板) · [命令行](#命令行) · [接入 AI 助手](#接入-ai-助手) · [常见问题](#常见问题)

## 一个 1.71 GB 的隐藏目录里有什么？

这台 Mac 一次扫出了 **27 个疑似残留目录，共 12.63 GB**。沿着 `~/.zcode` 里占用最大的目录往下查，除了办公套件，还能看到 Python 和几种文档处理工具。

```text
~/.zcode                                       1.71 GB
└── preinstalled-tools/                        1.63 GB
    └── production/tools/
        ├── libreoffice/                        844 MB
        ├── python/                             567 MB
        ├── pandoc/                             173 MB
        ├── poppler/                             79 MB
        └── qpdf/                                11 MB
```

**扫出的总量不等于能腾出的空间。** 比如同一次扫描中，`LarkShell` 占了 2.16 GB，里面可能还有飞书的本地聊天记录。先看清内容，再决定要不要清理。

## 本地面板

| 标签页 | 可以试试 |
| --- | --- |
| **卸载残留** | 点击占用条，拆解目录。切到「详细」查看路径和判断依据，或用 Finder 打开核对。 |
| **内存与 Swap** | 点击色块，查看活跃应用、系统占用、压缩内存和文件缓存。点选 Swap，查看系统用了多少硬盘空间做交换。 |
| **监听端口** | 按端口号、项目名或 PID 搜索。切到「详细」看运行时长和常驻内存，也可以直接打开本地开发服务。 |

面板支持中英文和深浅色切换。动图中的端口页使用示例项目名和进程数据。

**操作前留意两件事**

- 「可放心删」和「先确认」是规则给出的建议。即使工具认出了目录，里面也可能有你要保留的配置或数据。面板会在你第二次点击确认后，才通过 Finder 将目录移入废纸篓。
- 「释放」会在确认后向进程发送 `SIGTERM`。一个进程可能同时监听多个端口，终止它会影响正在运行的任务。

## 命令行

下面的命令只查询信息。拆解目录时，把 `~/.zcode` 换成你实际扫出的路径。

```bash
npx mac-dev-cleaner scan
npx mac-dev-cleaner scan --min-mb=50 --limit=10 --json
npx mac-dev-cleaner inspect ~/.zcode
npx mac-dev-cleaner ports
npx mac-dev-cleaner memory
```

这四种查询都支持 `--json`。要指定面板端口并关闭浏览器自动弹出功能，可运行 `npx mac-dev-cleaner ui --port=4173 --no-open`。

> [!WARNING]
> `npx mac-dev-cleaner trash <path>` 会直接把符合路径限制的项目移入废纸篓，**命令行不会二次确认**。请先核对完整路径。项目仍在废纸篓中时，可在 Finder 中选择「放回原处」。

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

> 帮我扫一下这台 Mac，拆开最大的三个目录看看。哪些像预装工具，哪些可能有我自己的数据？先别动任何文件。

## 常见问题

**扫描会查哪些位置？**

默认检查 `~/Library/Application Support` 和 `~/Library/Caches` 下至少 10 MB 的一级子目录，以及用户主目录 `~` 下至少 20 MB 的一级隐藏目录。扫描会跳过识别出的已安装应用、输入法和受保护目录。命令行与 MCP 默认最多返回 30 项，面板最多返回 40 项。总量只统计返回的结果。

**哪些路径允许移入废纸篓？**

清理时会单独检查路径和受保护名称。范围限于上述两个 Library 目录的直接子项，以及主目录下符合条件的一级隐藏项。通过路径检查的项目仍可能属于正在使用的应用。

**数据会离开本机吗？**

面板只监听 `127.0.0.1`，扫描在本机完成。`npx` 可能联网下载并缓存软件包。工具本身无需 API Key。接入 AI 助手后，助手的服务商可能收到工具返回的本地路径、进程详情等信息。

## 补充识别规则

遇到误报或想补充软件规则？欢迎[提交 Issue](https://github.com/cszo/mac-dev-cleaner/issues/new) 或修改 [known-leftovers.json](./rules/known-leftovers.json)。请提供应用名称和脱敏后的路径。

[MIT 许可证](./LICENSE)
