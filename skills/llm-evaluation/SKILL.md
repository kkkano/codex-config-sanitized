---
name: llm-evaluation
description: 对提示词、模型或工具变更做同样本对照，记录任务通过率、代价与典型失败。
---

先把用户目标写成可独立判定的验收条件。选取有代表性的正常、边界和历史失败样本，留出独立复测集。
固定输入、工具、权限、数据快照和推理参数，每次只改变一个因素。逐例记录基线与候选结果、时延和用量。
可执行的检查优先。人工或模型评审采用统一标准，隐藏版本、交换候选顺序，并用人工标注校准分歧。
按任务选择指标，列出样本量、配对差异、失败类型与回归例子，说明不确定性和回退条件。调用 SDK 前核对项目锁定版本。


按当前问题选读旧版示例，先核对项目版本与依赖。
`references/metrics.md`、`references/judge.md`、`references/human.md`、`references/comparison.md`、`references/regression.md`、`references/langsmith.md`、`references/benchmarks.md`。
