---
name: javascript-testing-patterns
description: 为 JavaScript 或 TypeScript 项目补具体回归测试、定位测试不稳定或调整测试配置。沿用项目已有框架。
---

从所在包的脚本、配置和相邻用例确认运行器、环境、测试路径与项目惯例。
把请求写成一个可观察的行为，检查现有用例能否覆盖。仅在有明确缺口或明确要求时新增测试。
优先通过公共入口或用户操作断言。异步行为等待可观察结果，隔离外部请求、时间或随机输入。
只模拟影响复现的边界，沿用现有清理方式。按项目脚本跑受影响用例，必要时扩大验证。
返回实际命令、结果和仍缺的证据。仅需运行已有测试时，直接使用项目入口。


按当前问题选读旧版示例，先核对项目版本与依赖。
`references/jest.md`、`references/vitest.md`、`references/unit.md`、`references/async.md`、`references/mocks.md`、`references/api.md`、`references/database.md`、`references/react.md`、`references/fixtures.md`、`references/snapshots.md`、`references/timers.md`。
