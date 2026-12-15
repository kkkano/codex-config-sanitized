# Codex Workspace Architecture

一套面向日常工程研发的 Codex 个人配置体系，围绕 **全局规范 + 按需工作流（Skills） + 单层多角色协作（Agents） + 工具扩展（MCP）** 四层组织，目标是把高频研发动作沉淀为可复用的结构化能力，同时保持主会话上下文轻量。

## 整体架构

```mermaid
flowchart TD
    U[用户需求] --> A[AGENTS.md 全局基线]
    A --> M[主线程 Codex]
    M -->|按需加载| S[Skills 14 个工作流与领域模式]
    M -->|独立子任务 / 只读复核<br/>max_depth = 1| AG[Sub-Agents 8 个专项角色]
    M -->|外部能力| MCP[MCP Servers]
    MCP --> C7[Context7 文档查询]
    MCP --> TV[Tavily 联网检索]
    MCP --> GH[GitHub MCP]
    MCP --> PW[Playwright 浏览器自动化]
```

### 分层设计思路

1. **基线层（`AGENTS.md`）**
   只放跨项目通用的工作原则：事实核验优先、沿真实入口做最小改动、明确授权边界（Git 写操作、删除、系统级改动）以及交付汇报格式。避免把具体领域知识塞进常驻提示词。

2. **工作流与模式层（`skills/`，共 14 个）**
   把不同阶段的研发方法拆成独立 Skill，分为**显式触发**和**按需触发**两类，防止高成本流程污染日常简单对话：
   - **显式触发（`allow_implicit_invocation: false`）**：只在显式点名时启用，不占默认上下文。
     - `reframe`：将模糊或跨领域的大白话需求收紧为带领域术语与验收依据的可执行规格
     - `architect`：系统级/跨模块设计，聚焦数据结构、状态归属、接口契约与故障恢复
     - `challenge`：针对方案、文档或模型结论做一手证伪与反例核验
     - `allen-mode`：高严谨端到端交付模式（读证对齐 → 先定结构 → 分单元实现 → 真实入口验证 → 假设熔断 → 独立复核）
   - **常规按需触发**：
     - 规划与分析：`plan`、`analyze`、`design`、`retro`
     - 工程与质量：`git-master`、`security-review`、`llm-evaluation`
     - 测试专项：`python-testing-patterns`、`javascript-testing-patterns`、`webapp-testing`

3. **角色协作层（`agents/`，共 8 个）**
   采用**单层星型派发**（`max_depth = 1`，`max_concurrent_threads_per_session = 6`），所有子角色禁止继续嵌套派发，由主线程统一收敛决策：
   - **执行类**：`executor`（明确范围内的独立实现）、`test-engineer`（测试补齐与回归复现）、`debugger`（跨模块根因定位）、`git-master`（Git 历史分析与授权写操作）
   - **只读审查类**：`code-reviewer`（功能回归与交付验收）、`critic`（方案可行性与假设反例）、`security-reviewer`（权限与敏感数据核对）、`database-reviewer`（PostgreSQL 查询与迁移评估）

4. **工具与外部连接层（`config.toml`、`scripts/mcp/`、`mcp-configs/`）**
   - **轻量启动器（`scripts/mcp/server.mjs`）**：为 Context7 和 Tavily 提供统一的 Node.js 24+ 封装，凭据从 `~/.codex/.env` 或进程环境变量读取，默认直连并在网络失败时按需回退到 `MCP_PROXY_URL`，同时对 Tavily `/research` 做了防重复创建任务的保护。
   - **远端与浏览器能力**：GitHub MCP 通过 `GITHUB_CODEX_MCP_TOKEN` 鉴权；Playwright MCP 通过 `npx` 按需拉起，并对关键浏览器操作配置 `approval_mode = "approve"`。
   - **备用模板（`mcp-configs/mcp-servers.json`）**：收录 15 个常见 `mcpServers` JSON 配置模板（Supabase、Cloudflare、Vercel、Firecrawl 等），方便按项目选用。

## 标准开发流程

```mermaid
flowchart LR
    R[需求澄清<br/>reframe / plan] --> D[架构与评审<br/>architect / critic]
    D --> I[分单元实现<br/>主线程 / executor]
    I --> V[真实入口验证<br/>test-engineer / testing skills]
    V --> C[独立只读复核<br/>code-reviewer / security-reviewer]
    C --> F[收尾与复盘<br/>git-master / retro]
```

- **小改动**：主线程直接按 `AGENTS.md` 完成读证、最小实现与真实入口验证，不额外起子 Agent。
- **复杂需求 / 跨模块改造**：先用 `reframe` / `plan` / `architect` 对齐数据结构与验收边界，再按独立单元拆分推进。
- **故障排查**：用 `analyze` 或派发 `debugger` 从实际入口定位预期与现象的首次分歧；连续两次修正仍复现同一失败时触发假设熔断，重新核验底层前提。
- **收尾沉淀**：复杂任务完成后用 `retro` 复盘，优先把重复踩坑固化为脚本、类型或测试检查，并清理过时的自然语言规则。

## 目录结构

仓库根目录直接对应本机 `~/.codex/` 结构，方便按需挑选或手动同步：

```text
.
├── AGENTS.md           # 全局协作基线
├── config.toml         # Agent 并发与 MCP 配置模板
├── agents/             # 8 个自定义子 Agent（TOML）
├── skills/             # 14 个自定义 Skill（含显式模式与领域模板）
├── scripts/mcp/        # Context7 / Tavily 启动器与锁定依赖
└── mcp-configs/        # 15 个备用 MCP JSON 模板
```

## 快速接入

1. 将需要的文件复制到 `~/.codex/` 对应位置（`skills/security-review` 也可放到 `~/.agents/skills/`）。
2. 如需启用 Context7 / Tavily MCP：
   - 在 `~/.codex/scripts/mcp/` 下运行 `npm ci --omit=dev --ignore-scripts`（需要 Node.js >= 24）。
   - 将 `config.toml` 中两处 `/path/to/.codex/scripts/mcp/server.mjs` 替换为本机绝对路径。
   - 在 `~/.codex/.env` 或系统环境变量中提供 `CONTEXT7_API_KEY`、`TAVILY_API_KEY`、`GITHUB_CODEX_MCP_TOKEN`，可选配置 `MCP_PROXY_URL` 与 `MCP_NETWORK_FIRST_ROUTE`。
