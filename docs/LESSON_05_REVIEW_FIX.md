# Lesson 05 · 独立审查修复记录

基线 `e21830f`，分支 `feature/lesson-05-learning-experience`。本轮在未提交的 Codex 样板上增量修复，等待 DSH 第二轮独立审查。

| 审查项 | 修复与核验 |
| --- | --- |
| P0-1 | 正式测验新增 o6 和 o7，使用现成逐选项反馈，均连接 `osb-scheduling`。浏览器提交验证 6/7 与 o7 错题保存，单元验证旧 5/5 和新 6/7 的备份往返及趋势。 |
| P0-2 | 按 Lesson 04 FINAL 的 Windows 术语区分软缺页与硬缺页，说明 EXE、DLL、映射文件和 pagefile 都可以作为读取来源；区分干净文件页丢弃、匿名或脏页写回及内存压力。 |
| P1-1 | 共享词汇新增 CPU burst、ready queue、FCFS、RR、抢占式／非抢占式调度、fairness、priority。复用 Lesson 04 的 throughput，沿用已有时间指标、调度和抢占动词短语与 context switch。 |
| P1-2、P1-8 | 先讲 FCFS、RR、边界入队先后及抢占，再通过同一工作负载讨论六项调度目标。区分响应、完成与累计等待，解释公平性、优先级、吞吐量与切换开销的取舍。 |
| P1-3 | 开场将 CPU 饱和、磁盘争用、I/O 等待、锁争用作为不同假设，各自说明验证所需证据；关闭浏览器后的变化只提示关联。 |
| P1-4 | 将连续同 PID 的 tick 合成一个矩形，保留区间刻度与三进程图例。长轴连续显示，窄屏在有文字提示的区域横向查看。 |
| P1-5 | 窄屏策略按钮纵向排列，时间片全宽，控件至少 44px；指标表保留表头关系，提供可聚焦滚动区与提示。 |
| P1-6 | 新增表驱动测试，对比手工时间序列及每个进程的四项指标、平均等待；加入不同到达间隔的 FCFS idle。 |
| P1-7 | `/labs#lab-os` 提供独立可展开指标说明；课程页和实验中心同用 OsLab。 |
| P2 | 写明 q=1 的 P2 响应为 1 − 1 = 0，q=4 第一完成为 P2；补图例、长时间轴、FCFS idle 测试、4 GiB 理论上限和分配失败／OOM 限定。额外平均值与上下文切换计数延后。 |

## 调度独立复算

默认任务 P1(0,5)、P2(1,3)、P3(2,1)。每个字符代表一个 CPU 时间单位，从 t=0 开始。在时间片边界先接收新到达任务，再让本轮未完成的任务排到末尾。比如 q=1 时，P2 在 t=1 先进入队列，随后 P1 回到队尾，因此 P2 当时就能运行。q=4 时，t=4 队列为 P2、P3、P1，P2 连续运行至 7，最先完成。最后一格结束是完成时刻，首格起点减到达是响应，完成减到达是周转，周转减 burst 是本模型等待。

| 策略 | 序列 | 完成 P1/P2/P3 | 等待 | 周转 | 响应 | 平均等待 |
| --- | --- | --- | --- | --- | --- | --- |
| FCFS | 111112223 | 5/8/9 | 0/4/6 | 5/7/7 | 0/4/6 | 3.33 |
| RR 1 | 121321211 | 9/7/4 | 4/3/1 | 9/6/2 | 0/0/1 | 2.67 |
| RR 2 | 112231121 | 9/8/5 | 4/4/2 | 9/7/3 | 0/1/2 | 3.33 |
| RR 3 | 111222311 | 9/6/7 | 4/2/4 | 9/5/5 | 0/2/4 | 3.33 |
| RR 4 | 111122231 | 9/7/8 | 4/3/5 | 9/6/6 | 0/3/5 | 4.00 |

现有模拟调度顺序与复算一致，本轮只从原时间线派生响应时间。没有为匹配基准修改队列算法。

## 仍待审查

- 请 DSH 重点评审术语首见处、入队边界及五题扩至七题后的教学覆盖。旧记录保留原分母，成绩趋势按各次分母计算。课程概览的历史最高字段仍是答对题数，跨五题和七题比较时应看趋势中的百分比。
- 请在真实 iPhone 上复验滚动区与 VoiceOver，特别是时间轴、指标表和底部固定导航。自动化使用 WebKit 模拟。
- 独立教育门仍待审查，未给出分数或模板通过结论。

## 文件与证据

- 课程和接入：`src/content/lessons/foundations.ts`、`src/components/lessons/lesson-view.tsx`、`src/components/lessons/scheduler-workshop.tsx`。阅读器的章内接入沿用上轮未提交样板。
- 实验和呈现：`src/components/labs/os-lab.tsx`、`src/components/labs/scheduler-timeline.tsx`、`src/app/globals.css`。模拟指标在 `src/lib/os-sim.ts`，题目映射在 `src/lib/study.ts`。
- 单元回归：`tests/os-sim.test.ts`、`tests/study.test.ts`、`tests/foundations.test.ts`、`tests/quiz.test.ts`。五题的旧断言对其他课程原样适用，Lesson 05 现在精确断言七题与唯一 ID。
- 浏览器：`tests/e2e/scheduler-lesson.spec.ts`、`tests/e2e/foundations.spec.ts`、`tests/e2e/app.spec.ts`。导入用例等待档案就绪并定位正确的状态消息，保留取消、接受、刷新和取消重置等原断言。
- 文档：本报告、`docs/PROJECT_STATUS.md`、`docs/AGENT_HANDOFF.md`。原 README 改动属用户，未纳入修复范围。
- 截图位于本地忽略目录 `test-results/lesson05-review/`，文件为 `desktop.png`、`iphone-390.png`、`timeline.png`、`lab-center.png`。

## 本地技术验证

| 命令 | 实际结果 |
| --- | --- |
| `npm run typecheck`、`npm run lint` | 通过 |
| `npm run build` | 通过，14 个静态页面 |
| `npm test` | 21 文件，160/160 |
| `npm run test:e2e`（端口 3114） | 完整首跑 127/128，Chromium 64/64、WebKit iPhone 63/64 |
| `npx playwright test tests/e2e/app.spec.ts -g 'learning mode, valid imports'`（端口 3115） | 修正 WebKit 恢复提示与取消提示的定位时序后，双引擎 2/2 |
| `npx playwright test tests/e2e/scheduler-lesson.spec.ts`（端口 3115） | 双引擎 4/4，含 390px 截图和 320px q=4、Reduce Motion、触摸、键盘、实验中心及测验持久化 |
| `npm run test:lan` | 双引擎 2/2 |

完整首跑失败附件在 `test-results/app-learning-mode-valid-im-88d25-mations-and-visual-previews-webkit-iphone/`。修正后验证受影响用例，没有再次执行整套 128 项。Lesson 04 专项双引擎 8/8；源码对照确认 Lesson 04/06 内容块及 o1–o5 答案索引与 HEAD 一致。此工作区尚无对应 CI。

## 新计分题原文与反馈

### o6

Three jobs arrive with (arrival time, CPU burst): P1 (0, 5), P2 (1, 3), P3 (2, 1). Under FCFS, what is the CPU order and P2's waiting time?

FCFS serves ready jobs in arrival order without interrupting a burst.

- **A. P1 → P2 → P3; P2 waits 4**（正确）\
  P1 runs from 0 to 5. P2 arrives at 1 and first runs at 5, so it waits 5 − 1 = 4.
- **B. P1 → P2 → P3; P2 waits 7**\
  Seven is P2’s turnaround (8 − 1). Subtract its three CPU units to get four units of waiting.
- **C. P1 → P3 → P2; P2 waits 5**\
  P3 is shorter, but it arrived after P2. FCFS selects by arrival order, not burst length.
- **D. P1 → P2 → P1 → P3 → …; P2 waits 0**\
  That early alternation is characteristic of RR with a one-unit quantum. FCFS lets P1 finish its burst.

### o7

Use the same jobs P1 (0, 5), P2 (1, 3), P3 (2, 1). In RR, boundary arrivals join before the interrupted job goes to the back. What changes for P2 when the quantum drops from 4 to 1?

A shorter quantum can improve first response without improving all metrics.

- **A. Response falls from 3 to 0, and both completion and waiting fall by 3**\
  P2 gets its first turn sooner but returns to the queue twice. Its final CPU unit still ends at 7.
- **B. Response stays at 1, completion stays at 7, and waiting stays at 3**\
  At q=1, P2 arrives at 1 and starts at 1, so response is 1 − 1 = 0. At q=4 it first starts at 4.
- **C. Response falls from 3 to 0, but completion stays at 7 and waiting at 3**（正确）\
  At q=4 P2 runs 4–7. At q=1 it runs 1–2, 4–5 and 6–7. Both finish at 7, so waiting is 7 − 1 − 3 = 3.
- **D. Response falls from 3 to 0 because P2 moves to the front every time it is preempted**\
  New arrivals at a boundary enter before the interrupted task. A preempted task goes to the back, not the front.
