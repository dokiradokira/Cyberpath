# Lesson 05 · 第三轮送审记录

工作区 `D:\cyberpath`，分支 `feature/lesson-05-learning-experience`，基线 `e21830f`。此前样板与审查修复仍在同一未提交工作区。README 用户改动保留，暂存区为空。

## P0 成绩与兼容性

首页、学习进度表和历史趋势使用每次正式测验记录的得分和分母，正确率最多显示一位小数。最高成绩比较未取整的比例，同百分比优先最近。通过 IndexedDB 已有索引逐条汇总当前档案世代的测验，同时排除复习记录，读取时只保留每门课的最近与最高。摘要没有对应完整记录时显示“答对题数，分母未知”。进度页明确最高成绩的比较范围是有完整记录的测验。

浏览器夹具将 Lesson 05 的旧 5/5、新 5/7 与 Lesson 04 的 4/5 同时恢复到同一档案，验证首页和进度一致，历史趋势还保有三条记录；再提交真实 7/7 校验首页、最高／最近成绩和四条历史。另以只有摘要的旧档案验证降级。修复了读取层将旧五题摘要误判为七题且拒收的问题，只接受 Lesson 05 旧五题的合法错题形态，仍拒绝带有新题 ID 的不一致摘要。未在记录中补造总题数。

| 实际结果 | 界面 |
| --- | --- |
| 5/5 | 5 / 5 · 100% |
| 4/5 | 4 / 5 · 80% |
| 5/7 | 5 / 7 · 71.4% |
| 7/7 | 7 / 7 · 100% |

## P1 计算练习

**题目。** RR 的时间片 q=2。P1 在 t=0 到达，需要 5 个 CPU 单位；P2 在 t=1 到达，需要 3 个；P3 在 t=2 到达，需要 1 个。时间片边界先接纳同时到达的任务，再将未完成任务放回队尾。写出每段执行的起止时刻，计算三个进程的完成、等待、周转和响应时间。

**提示。** 先判断 t=2 时 P3 与被抢占的 P1 的入队顺序；记录剩余 CPU burst，进程可以在时间片用完前完成；把首次运行与最终完成分开记。

**提交后的参考。** `P1 0–2 → P2 2–4 → P3 4–5 → P1 5–7 → P2 7–8 → P1 8–9`。t=2 时队列是 P2、P3、P1；t=4 时 P2 回到 P3、P1 后。P3 一格就完成，余下执行量按队列继续。

| 进程 | 完成 | 等待 | 周转 | 响应 |
| --- | ---: | ---: | ---: | ---: |
| P1 | 9 | 4 | 9 | 0 |
| P2 | 8 | 4 | 7 | 1 |
| P3 | 5 | 2 | 3 | 2 |

**反馈。** 周转是完成减到达；本实验没有 I/O 阻塞，等待是周转减 CPU burst；响应是首次运行减到达。常见误区是 t=2 把 P1 插在 P3 前、强制让 P3 用完两格、把首次运行时刻直接当作响应、只计算第一次等待。使用现有 Explain 练习，要求非空输入才可提交并揭示完整推导，自评内容不计分且不存储。

## P1 手机与无障碍

跳到正文仍为可聚焦的原生链接，激活时显式将焦点转交 main。窄屏为固定导航预留滚动空间，滚动区保留横向滚动并显示提示、焦点边框。调度控件取得焦点且被遮挡时会滚动到可操作位置。保留原 Motion 配置与 Reduce Motion。

自动化在 390px 和 320px 使用坐标命中检查焦点后的 Skip Link、FCFS/RR、时间片和结果表，另验证表格实际可横滚、表格底部在固定栏上方、页面无横向溢出、页脚到达。Chromium 测原生 Tab 到达 Skip Link；WebKit iPhone 模拟检查程序聚焦后同一可见状态及 Enter 激活，真实移动硬件的 Tab 路径仍待检。可访问性自动检查包括图像名称与区间标签、图例列表、策略按下状态、预测与运行结果、表头、展开后的指标定义。原调度定向用例同时覆盖触摸、单步和重置。

**真实 iPhone VoiceOver 与系统选择器 · NOT VERIFIED。** 可按以下顺序复核：

1. iPhone Safari 打开 Lesson 05，开启 VoiceOver。用左右扫依次听到「跳到正文」并双击，确认焦点进入正文且顶部链接不继续覆盖内容。有外接键盘时开启完整键盘控制，再用 Tab 与 Enter 重复。
2. 读 FCFS 和 RR，确认能区分已按下与未按下。选 RR，双击时间片，确保系统选择器能打开、读到选项并完成选择。
3. 选择预测，分别触发单步、运行到结束、重置，确认预测反馈和状态更新可听见。检查图像名称读出时间区间，随后能读出 P1／P2／P3 的名称。
4. 用读屏方式进入结果表与可横滚容器，确认列名随单元格可理解。展开指标解释，并检查滚到底部后页脚与控件不被底栏挡住。开关 Reduce Motion 后各复查一次。

## 本轮文件

- 成绩：`src/lib/quiz-scores.ts`、`src/hooks/use-quiz-scores.ts`、`src/lib/history-repository.ts`、`src/lib/storage.ts`、`src/lib/study.ts`、`src/components/overview.tsx`、`src/components/progress-view.tsx`、`src/components/study-dashboard.tsx`。
- 练习：`src/content/lessons/foundations.ts`、`src/components/lessons/lesson-practice.tsx`、`src/types/index.ts`。
- 移动端：`src/app/globals.css`、`src/components/layout/shell.tsx`、`src/components/labs/os-lab.tsx`。
- 测试：`tests/quiz-scores.test.ts`、`tests/storage.test.ts`、`tests/study.test.ts`、`tests/foundations.test.ts`、`tests/e2e/lesson05-final.spec.ts`。
- 既有用例同步：`tests/e2e/vocabulary-learning.spec.ts` 在切到词汇页后等待水合，再点击闪卡复习，保留原有断言。
- 交接：本报告、`docs/PROJECT_STATUS.md`、`docs/AGENT_HANDOFF.md`。此前未提交文件见 [上轮报告](LESSON_05_REVIEW_FIX.md)。

## 截图与人工观察

以下文件位于本地忽略目录 `test-results/lesson05-final-review/`：

| 文件 | 画面 |
| --- | --- |
| `course-desktop.png` | 桌面课程调度章节 |
| `course-390.png` | WebKit iPhone 390px，课程内结果和展开指标 |
| `course-320.png` | WebKit iPhone 320px，横滚至最后一列，结果仍在底栏上方 |
| `lab-center.png` | 独立调度实验中心 |
| `overview.png` | 首页实际分母与百分比 |
| `progress.png` | 学习进度的混合题数、最近与最高分 |

查看了窄屏截图与成绩表截图。窄屏右滚时左侧列退出滚动区，提示保持可见；滚回左侧可读进程标识。截图来自模拟浏览器，真实 VoiceOver 与本地硬件 Tab 顺序仍待检查。

## 最终测试结果

| 命令 | 结果 |
| --- | --- |
| `npm run typecheck` | 通过 |
| `npm run lint` | 通过 |
| `npm run build` | 通过，生成 14 个静态页面 |
| `npm test` | 22 个文件，163 通过，0 失败 |
| `npm run test:e2e` | 首跑 135 通过、1 失败。WebKit 词汇用例在切页水合前点击闪卡；加入就绪断言后原用例双引擎复跑 2/2 |
| `npm run test:e2e -- --workers=2 --output=test-results/lesson05-final-full` | 最终完整重跑 136 通过，0 失败。Chromium 与 WebKit iPhone 各 68 项，包含 Lesson 04 专项 |
| `npm run test:lan` | Chromium 与 WebKit iPhone 各 1 项，2 通过，0 失败 |

最终完整运行的 Playwright 状态文件 `test-results/lesson05-final-full/.last-run.json` 为 passed，失败列表为空。截图和运行产物均在 Git 忽略目录。此轮没有对应远程 CI。

## Git 与剩余验收

分支与 HEAD 仍为 `feature/lesson-05-learning-experience` 和 `e21830f`，未创建提交，暂存区为空。核对了本轮文件、此前未提交样板及用户 README，未发现意外变更。README 前后 SHA-256 一致。Lesson 04 和 Lesson 06 内容块与 HEAD 一致，未调整 schema、contentVersion 或正式测验 ID 与答案。

独立教学复审、真实 iPhone VoiceOver、系统时间片选择器及外接键盘导航仍待验收。本记录不下课程或模板通过结论。
