# Codex 配置

这份脱敏快照包含两份 `AGENTS.md`、8 个自定义 Agent、14 个用户 Skill 和 MCP 配置。

| 仓库文件 | 本机位置 |
| --- | --- |
| [全局协作约定](codex/AGENTS.md) | `~/.codex/AGENTS.md` |
| [用户主目录规则](home/AGENTS.md) | `~/AGENTS.md` |
| [Agent 定义](codex/agents/) | `~/.codex/agents/` |
| [Codex Skill](codex/skills/) | `~/.codex/skills/` |
| [共享 Skill](user-skills/) | `~/.agents/skills/` |
| [Agent 和 MCP 配置片段](codex/config.toml) | 按需合并到 `~/.codex/config.toml` 的对应表 |
| [Context7 和 Tavily 启动器](codex/scripts/mcp/) | `~/.codex/scripts/mcp/` |

## MCP

Context7 和 Tavily 使用 Node.js 24 或更高版本。在启动器目录执行 `npm ci --omit=dev --ignore-scripts`，再把配置片段中的两处 `/path/to/.codex/scripts/mcp/server.mjs` 换成本机绝对路径。启动器优先从本机 `~/.codex/.env` 读取 `CONTEXT7_API_KEY` 和 `TAVILY_API_KEY`，也可从进程环境读取。默认直连，设置 `MCP_PROXY_URL` 后支持代理回退。

GitHub 通过环境变量 `GITHUB_CODEX_MCP_TOKEN` 取令牌。Playwright 使用 `npx` 启动。

[备用 MCP 示例](codex/mcp-configs/mcp-servers.json) 提供 15 项 `mcpServers` 格式的示例，供兼容该 JSON 格式的客户端选用。
