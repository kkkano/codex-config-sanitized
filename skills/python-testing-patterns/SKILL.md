---
name: python-testing-patterns
description: Python 回归测试设计、夹具管理和不稳定用例诊断，优先遵循仓库现有测试约定。
---

先确认解释器、依赖锁、运行器、相邻用例和已有 fixture。描述要复现的外部行为，核对已有覆盖。
仅在明确需要时补用例。沿用项目数据隔离与清理机制，控制时间、网络和并发等变化来源。
按原入口验证，区分产品行为、夹具和执行环境的影响。报告复现条件、命令和结果。


按当前问题选读旧版示例，先核对项目版本与依赖。
`references/pytest.md`、`references/fixtures.md`、`references/parameters.md`、`references/mock.md`、`references/exceptions.md`、`references/async.md`、`references/monkeypatch.md`、`references/temp-files.md`、`references/conftest.md`、`references/property.md`、`references/database.md`。
