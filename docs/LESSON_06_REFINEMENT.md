# Lesson 06 · Targeted Refinement

基线：`f4c46e9`（`feature/lesson-06-learning-experience`）。

本轮只做定向修复，不改变八章结构、稳定 ID、七道 quiz、四道练习层级、TerminalLab 单实例、权限模拟边界或 Lesson 04/05 内容。

## 修复

### PATH 大小写

`src/lib/terms.ts` 现在把词汇表拆成两个索引：

- 普通词、短语、复数和小写别名仍用不区分大小写的匹配；
- 全大写缩写（如 `PATH`、`PC`、`DMA`、`ALU`）使用精确大小写匹配。

因此：

| 输入 | 结果 |
| --- | --- |
| `path` | 不标记为 PATH |
| `PATH` | 标记为 path variable |
| `path variable` | 标记为完整短语 |
| `PATH variable` | 优先匹配完整短语 |
| `$PATH` | 标记为 PATH |

不会删除 `PATH` alias，也不会影响普通词汇的复数与注释。

### l1

正确选项改为：

> It parses and expands the command, then runs a built-in itself or starts an external program.

explanation 明确区分：`cd`、`export` 等内建命令由 Shell 自身执行；外部命令才由 Shell 请求操作系统启动新进程。题目 ID、答案索引和七题结构保持不变。

### 学习目标与测评

- `technicalGoals` 新增 shell/environment variable、quoting、word splitting、pathname expansion 和最终 argument vector。
- `objectives` 新增变量、引号、分词和 glob 的预测能力。
- completion 增加“预测最终参数”。
- 原有四道练习的层级与顺序保持；`Understand` 练习扩展为同时识别 `ls` 参数，并判断 `NAME="Cyber Path"` + `"$NAME"` + `*.txt` 的最终参数。
- 没有增加新 quiz 或新练习，避免改变既有题量和历史兼容。

### P2-1

标题改为 **The expansion order covered in this lesson**，并增加说明：

- Bash 还执行 brace expansion、arithmetic expansion、command substitution；
- brace expansion 在 tilde/parameter expansion 之前；
- 本图只覆盖本课阶段，不代表 Bash 全部流程。

### P2-2

`l3` prompt 改为 **What does chmod 640 allow for a regular file?**，答案与权限计算不变。

## 测试

- `npm run typecheck`：通过
- `npm run lint`：通过
- `npm test`：22 文件，168/168
- `npm run build`：通过，14 个静态页面
- 完整 Playwright：见 `LESSON_06_REFINEMENT_RESULTS.md`（本轮执行后填写真实结果）
- LAN：见结果文件

## 说明

真实 iPhone Safari、系统键盘、VoiceOver 和 CI 仍未验证；`terminal-sim` 仍是教学模拟器，不实施真实权限检查。
