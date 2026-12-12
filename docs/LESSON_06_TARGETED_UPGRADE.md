# Lesson 06 · Targeted Teaching Upgrade

基线：`c0848ee`（`feature/lesson-06-learning-experience`）。

本轮处理 DSH 独立审查中的 P0/P1，不改变 Lesson 06 的八章结构、稳定 ID、原有 `l1–l5`、四道练习、TerminalLab 单实例、`terminal-sim` 的既有命令边界、IndexedDB schema、`contentVersion` 或 Lesson 04/05 内容。

## 改动

### Shell Expansion

`src/components/lessons/shell-expansion.tsx` 新增正文内教学模块，并在 `lin-shell` 中渲染：

- shell variable、environment variable、`$HOME`、`export`、未定义变量与空字符串。
- 单引号、双引号、无引号的对照表与实际 `printf` 输出。
- word splitting：`set --` 计数，区分一个字符串和多个参数。
- pathname expansion：`*.txt`、`file?.txt`、`report[1-3].txt`、无匹配和加引号的行为。
- tilde expansion：`~`、`~/Documents`、`"~"`。
- 原创 SVG：parse → expand → word splitting → pathname expansion → quote removal → argv → execute，并注明 brace/command substitution/arithmetic 属于同一扩展阶段但本课不展开。
- 四个无计分预测题及结果、错误解释和“真实 Bash / 浏览器模拟器”边界说明。

`foundations.ts` 的 `lin-shell` 同步补入变量、环境变量、引号、分词、路径展开与 quote removal 的段落，使 `l1` 的解释不再引用未教概念。

### Vocabulary

新增 10 个共享词条：`shell variable`、`environment variable`、`variable expansion`、`word splitting`、`pathname expansion`、`glob`、`single quotes`、`double quotes`、`quote removal`、`argument`，包含中文释义、英文定义、语境例句和 aliases。

### Permissions 与模拟器

- `lin-permissions` 明确 `755 = rwxr-xr-x`，文件上的 `x` 是可执行，目录上的 `x` 是搜索/穿越；补充 `chmod 755 script.sh` 与 `chmod 755 shared/` 对照。
- 新增 600/640/755/777 权限矩阵。
- `terminal-sim.ts` 的 `ls -l <file>` 现在输出类型和权限，例如 `-rwxr-xr-x  script.sh`；模拟器仍只修改虚拟元数据，不执行真实授权。
- 模拟器边界不变：无通用管道、无独立 stderr、无 fd 复制、无 pipefail、无所有权检查。

### SVG 移动端

保留八幅原有 SVG 与视觉语言，新增一个 Expansion 流程图。≤600px 时把节点文字提升到 13px、hint 提升到 10.5px，减少图框内边距；新图使用 280 宽 viewBox，320px 下约为 12px 主文字。所有图保留 figcaption 等价文字。

## 验证

| 命令 | 结果 |
| --- | --- |
| `npm run typecheck` | 通过 |
| `npm run lint` | 通过 |
| `npm test` | 22 文件，166/166 |
| `npm run build` | 通过，14 个静态页面 |
| 完整 Playwright（140） | **140/140 通过**（Chromium 70、WebKit iPhone 70） |
| Lesson 04/05/06 专项 | **20/20 通过** |
| `npm run test:lan` | **2/2 通过** |

完整 Playwright 使用 `test-results/lesson06-upgrade-full` 输出；不再只依赖定向复跑。

## 未验证/限制

- 真实 iPhone Safari、系统键盘、VoiceOver：**NOT VERIFIED**。
- 320/390 的 SVG 自动截图只能证明可见与尺寸；真机阅读舒适度仍需人工复查。
- `terminal-sim` 仍是教学模拟器：不检查真实所有权，不执行重定向/管道/fd 复制，不是 shell 实现。
- 当前工作区没有 Lesson 06 的 CI 运行记录；本地验证不等同于 CI。
- 本轮未 Push、未 Merge、未部署。

## 质量自评

按 `CURRICULUM_QUALITY_STANDARD.md` 自评 **91/100**（独立复审为准）：内容深度与准确性 23/25、零基础可访问性 18/20、技术英语 14/15、结构 10/10、实验 14/15、评估 9/10、真实应用 3/5。主要保留项是真实设备/辅助技术验证与模拟器边界。
