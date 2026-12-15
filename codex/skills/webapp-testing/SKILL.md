---
name: webapp-testing
description: 复现本地 Web 应用的交互异常，验证关键路径、视口差异与渲染结果。
license: Complete terms in LICENSE.txt
---

先找项目已有的服务、测试脚本、浏览器工具和工作目录，确认实际地址与端口。
用用户的操作顺序复现，记录预期状态、实际结果、视口和必要的控制台信息。按可观察的页面状态等待。
需要临时管理多个服务时，先读 `scripts/with_server.py --help`，在项目目录用 Python 执行该脚本，逐对给出 `--server` 与 `--port`，用 `--` 接测试命令。只清理自己启动的进程。
项目已有 Python Playwright 时，可按需参考 `examples/element_discovery.py`、`examples/console_logging.py` 和 `examples/static_html_automation.py`，将地址和临时文件位置换成当前环境的值。
修复后重走原路径，交代验证过的浏览器、视口、结果与剩余差异。
