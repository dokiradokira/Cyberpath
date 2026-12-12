# Lesson 06 · Linux and the Command Line 审查包

> 2026-11-28 DSH targeted upgrade: see [LESSON_06_TARGETED_UPGRADE.md](LESSON_06_TARGETED_UPGRADE.md). 本文以下内容记录升级前的 Codex 送审包；升级后新增 Shell Expansion 模块与第 9 幅流程图、10 个共享词条，完整 Playwright 已重跑 140/140。

基线 `a267b67` 为 Lesson 05 的 master 合并提交，[master CI](https://github.com/dokiradokira/Cyberpath/actions/runs/46130130429) 已通过。Lesson 06 改动在独立功能分支开发。

完整英文正文、中文词条、练习选项和反馈见 [课程源码](../src/content/lessons/foundations.ts) 中的 `linuxCommandLine`。八幅原创 SVG 的节点、连线、图注和文字等价说明见 [LinuxWorkshop](../src/components/lessons/linux-workshop.tsx)，对应章节内可直接查看成图。

| 稳定章节 ID | 阅读任务 | 原创图解 |
| --- | --- | --- |
| `lin-case-study` | 无桌面服务器部署场景，先确认位置、目标和变更范围 | 执行前四步检查 |
| `lin-shell` | 跟踪终端、Shell 拆词与展开、命令查找、内建与子进程 | 按键到输出的分支图 |
| `lin-paths` | 从三个工作目录预测路径，区分波浪号展开和内核路径查找 | 模拟文件系统树 |
| `lin-files` | 读内容、查元数据、创建、复制、移动、覆盖和删除 | 写入前后状态链 |
| `lin-permissions` | 数字与符号模式，父目录搜索、所有权、ACL 与政策 | 640 权限矩阵 |
| `lin-pipes` | 追踪 fd 0/1/2、管道、重定向顺序和退出状态 | 管道与输出重定向并排图 |
| `lin-safety` | 用症状区分命令查找、路径、权限、类型和操作政策 | 错误诊断树 |
| `lin-summary` | 用完整模型解释一次成功或失败，引出进程控制、远程会话和脚本 | 端到端关系图 |

路径章只有一个课程内终端。文件章和权限章链接到 `#lab-terminal`，返回后保留同一模拟文件与目录。实验中心仍通过 `/labs#lab-terminal` 使用同一个组件与模拟器，拥有独立会话。组件保留原任务和重置，补充 `pwd` 实际工作目录回显，以免将当前目录与主目录混为一谈。课程入口先预测，再按提示逐条执行、观察并核对结果。

| 操作 | 真实 Linux / Bash | 当前浏览器模拟 | 教学使用 |
| --- | --- | --- | --- |
| pwd | 打印当前工作目录，可有逻辑与物理路径差异 | 打印当前模拟绝对目录 | 从工作目录预测相对路径 |
| ls | 支持多个参数和多种元数据选项 | 一个目标，简化的 `-l/-a`；长格式主要展示模式，隐藏条目规则未完全复现 | 检查名称和权限位 |
| cd | 当前 Shell 改变工作目录，涉及搜索权限等 | 变更模拟 cwd，支持省略目标、`~` 和常见相对路径；无授权、符号链接 | 比较同一文件的不同相对写法 |
| mkdir、touch | 创建目录／文件；touch 可改变时间戳 | 创建目录／空文件，`mkdir -p` 简化支持；无时间戳 | 比较新增条目与文件内容 |
| cat | 将文件数据写到标准输出 | 读取单个模拟文本文件 | 检查相对路径和写入结果 |
| chmod | 符号与数字模式，受所有权及政策约束 | 数字模式，只改元数据，无访问授权 | 预测并观察 600 的显示 |
| pipe | 进程以管道连接字节流 | 无通用管道 | 图解、推理和测验 |
| 重定向 | Shell 独立配置 fd，可截断、追加或复制描述符 | 仅教学用简单 echo 写入和追加，无通用 fd 或独立 stderr | 终端演示追加，图解区分 2>&1 顺序 |
| exit / pipefail | Shell 提供命令或管道退出状态 | 单条模拟指令退出码，无 pipefail | 对比运行结果，真实管道状态用推理 |
| rm、cp、mv、less、head、tail | 常规文件工具 | rm 仅操作虚拟树；其余此处未模拟 | 讲解概念和安全边界 |

## 词汇与评估

保留已有词汇 ID，补充终端、路径、权限、流及执行动作和短语。通过课程词条进入共享词汇系统，继续支持正文注释、收藏与复习。避免用同一个 alias 同时表示处理器流水线和 Shell 管道链。

保留 Understand／Apply／Reason 原练习，新增 Explain，要求独立用英文区分终端解析、命令查找、相对路径与 stderr，再对照参考。保留正式题 `l1–l5` 及答案索引；新增 `l6` 父目录搜索权限和 `l7` 左到右重定向，各含四个选项和针对性反馈。历史题数取当次记录，旧五题摘要仍兼容且不会据摘要推断分母。

参考：[Linux 路径解析手册](https://man7.org/linux/man-pages/man7/path_resolution.7.html)，[GNU Bash 手册](https://www.gnu.org/software/bash/manual/)。课程以讲解普通文件系统和常见 Bash 行为为主，命令执行只发生在虚拟树内。

## DSH 评审重点

1. 让零基础学员区分终端、Shell 与子进程，能解释 cd 对当前 Shell 的意义。
2. 独立复算目录搜索权限、两种重定向顺序及 pipefail 无法从模拟器验证的边界。
3. 检查词条是否恰在首次需要时出现，英文例句和中文释义是否贴合语境。
4. 检查 320px／390px 图注易读性，真机键盘弹出后能否提交并读到输出。真实 iOS 系统键盘和 VoiceOver 尚未自动验收。

## 自评与已知边界

按 Curriculum Quality Standard 1.0 自评 **87/100**，供审核对照。

| 维度 | 自评 | 证据与保留项 |
| --- | ---: | --- |
| 深度与准确性 | 22/25 | 区分 Shell 展开／内核路径查找、文件／目录权限、fd 复制顺序；系统差异仍请独立核对 |
| 初学者可读性 | 17/20 | 部署情境、图文交替、预测后验证；尚无真实初学者可用性观察 |
| 技术英语 | 13/15 | 英文解释与语境词条共享；词条密度请评审 |
| 课程结构 | 9/10 | 八个稳定章节，从命令流到诊断 |
| 互动实验 | 13/15 | 同一虚拟目录反复操作并验证，授权和通用管道只做图解 |
| 考核 | 9/10 | 三层反馈、Explain 自评、两道新正式题 |
| 工程应用 | 4/5 | 服务器场景和可复现诊断，真实环境操作尚待人工验收 |

已知模拟边界：无一般 Shell 解析、权限检查、符号链接、独立文件描述符或 pipefail；真实 Linux 的隐藏文件过滤和时间戳也未复现。未修改 `terminal-sim.ts`，没有新增依赖。课程图的读屏标签和文字等价说明经过结构检查，真机 Safari 键盘、VoiceOver 与真实 Linux 实践尚待人工验证。

桌面、390px、320px 与 Shell 流程图截图位于忽略目录 `test-results/lesson06-review/`，依次为 `linux-1280.png`、`linux-390.png`、`linux-320.png` 和 `shell-flow.png`。

## 词汇、练习、测验索引

- 37 个本课共享词条：shell、terminal、prompt、directory、absolute path、relative path、permission、pipe、redirection、terminal emulator、working directory、built-in command、external command、path variable、owner、group、file descriptor、standard input、standard output、standard error、exit status、invoke、resolve a path、traverse、inspect、redirect、append、overwrite、truncate、quote、expand、change directory、run a command、elevated privileges、permission denied、command not found、shell pipeline。
- 4 个练习：

  - **Understand** — Which part of ls -l /var/log is the argument?
  - **Apply** — You want to add a line to an existing file without deleting its contents. Which operator should you use?
  - **Reason** — A teammate suggests chmod 777 to fix an access error. Why is that a poor default?
  - **Explain** — Explain in English what happens when you type cat ../readme.txt from /home/student/projects. Then explain why an error may still appear after redirecting stdout.

- 7 道计分题：

  - **l1** — What does the shell do when you type a command?
  - **l2** — You are in /home/student and run cat notes.txt. Which file is read?
  - **l3** — What does chmod 640 allow?
  - **l4** — What does the pipe in cat access.log | grep 500 do?
  - **l5** — A command prints 'Permission denied'. What should you check first?
  - **l6** — You are in /home/student/projects. readme.txt is readable, but search permission on its parent /home/student has been removed for your user. What happens when you try cat ../readme.txt on Linux?
  - **l7** — In Bash, original stdout is the terminal. A program writes normal output and an error. With command 2>&1 > out.txt, where does each go?

## 实际测试与改动范围

| 命令 | 结果 |
| --- | --- |
| `npm run typecheck`、`npm run lint` | 通过 |
| `npm run build` | 通过，14 个静态页面 |
| `npm test` | 22 文件，164/164 |
| `npx playwright test tests/e2e/lesson06.spec.ts` | Chromium 与 WebKit iPhone 4/4；修正 320px 预测按钮换行后通过 |
| `npm run test:e2e -- --workers=2 --output=test-results/lesson06-full` | 完整运行 138/140，Chromium 70/70、WebKit iPhone 68/70；Lesson 04/05/06 专项均通过 |
| 两个失败用例双引擎定向复跑 | 4/4。F03 待巩固与收藏队列用例先等水合和两条数据就绪，保留原断言；此测试同步修改后未再跑完整套件 |
| `npm run test:lan` | 2/2 |

代码涉及 Lesson 06 数据、SVG 章节组件、阅读器嵌入、TerminalLab 教学提示和换行样式、测验主题映射、严格的旧五题摘要兼容。测试涉及课程结构、测验、档案、Lesson 06 浏览器定向和两个既有词汇用例的就绪同步。Lesson 04/05 内容块与基线一致，旧 l1–l5 的答案索引经源码对照保持。未改模拟器核心、IndexedDB schema 或 contentVersion。README 保持原用户改动，截图与运行产物不进入提交。
