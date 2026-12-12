import { AnnotatedText } from "./annotated-text";

function Code({ children }: { children: string }) {
  return (
    <pre className="shell-code">
      <code>{children}</code>
    </pre>
  );
}

function ExpansionFlow() {
  const steps = [
    ["input", "Input line", "整行输入"],
    ["parse", "Parse syntax", "识别引号与操作符"],
    ["expand", "Expand: ~ and $NAME", "先替换变量与波浪号"],
    ["split", "Word splitting", "只拆分未加引号的结果"],
    ["glob", "Pathname expansion", "只匹配未加引号的结果"],
    ["quotes", "Quote removal", "删除引号字符"],
    ["argv", "Final arguments", "程序收到的 argv"],
    ["exec", "Execute command", "内建或外部程序"],
  ] as const;
  const top = 25;
  const gap = 43;
  const height = top + (steps.length - 1) * gap + 30;
  const y = (index: number) => top + index * gap;
  return (
    <figure className="linux-figure shell-expansion-figure">
      <svg
        role="img"
        aria-label="Shell processing: parse, expand, split, glob, remove quotes, then execute"
        viewBox={`0 0 280 ${height}`}
      >
        {steps.slice(0, -1).map(([id], index) => (
          <g key={`arrow-${id}`}>
            <path d={`M140 ${y(index) + 20}V${y(index + 1) - 20}`} />
            <path
              d={`M137 ${y(index + 1) - 25}l3 4 3-4`}
              className="shell-arrow"
            />
          </g>
        ))}
        {steps.map(([id, label, hint], index) => (
          <g key={id} transform={`translate(140 ${y(index)})`}>
            <rect x="-122" y="-20" width="244" height="40" rx="6" />
            <text y="-2">{label}</text>
            <text className="linux-figure-hint" y="13">
              {hint}
            </text>
          </g>
        ))}
      </svg>
      <figcaption>
        <strong lang="en">From one line to argv</strong> ·
        先解析语法，再展开变量与波浪号；只有未加引号的结果会继续分词和匹配路径名，最后移除引号并把参数交给程序。Bash
        的完整顺序还包括 brace expansion（在 tilde 和 parameter expansion
        之前）以及 command substitution、arithmetic expansion；本图只展开本课重点阶段，不代表
        Bash 的全部处理流程。
      </figcaption>
    </figure>
  );
}

export function ShellExpansion() {
  return (
    <div className="shell-expansion">
      <h3 lang="en">From text to arguments</h3>
      <p lang="en">
        <AnnotatedText text="The shell does not hand your typed line directly to a program. It parses syntax, expands values, splits unquoted results into words, matches pathnames, removes the quote characters, and finally passes an argument vector to the command. The same input can therefore produce different arguments depending on quoting." />
      </p>

      <h4 lang="en">Variables: stored text with a name</h4>
      <p lang="en">
        <AnnotatedText text="A shell variable is a named value in the current shell process. Define it without spaces around the equals sign, then read it with a dollar sign. An environment variable is the same kind of value after it has been exported, so child processes inherit it. HOME is normally an environment variable; NAME below is an ordinary shell variable until export sends it to a child." />
      </p>
      <Code>{`NAME="CyberPath"
echo "$NAME"
export NAME
bash -c 'echo "$NAME"'`}</Code>
      <p lang="en">
        <AnnotatedText
          text={
            'An undefined shell variable and a shell variable set to an empty string both expand to nothing in ordinary use. The difference appears when the empty result is quoted: "$EMPTY" is one empty argument, while an unquoted $EMPTY disappears completely. With set -u, reading an undefined shell variable is an error instead. Quote the expansion when the value must remain one argument, even if it is empty.'
          }
        />
      </p>
      <div className="shell-table-wrap">
        <table className="shell-table">
          <caption>
            Quoting the same shell variable · real Bash, not the browser simulator
          </caption>
          <thead>
            <tr>
              <th scope="col">Command</th>
              <th scope="col">Arguments seen by printf</th>
              <th scope="col">Why</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <code>NAME=&quot;Cyber Path&quot;</code>
                <br />
                <code>printf &apos;&lt;%s&gt;\n&apos; $NAME</code>
              </td>
              <td>
                <code>&lt;Cyber&gt;</code>
                <br />
                <code>&lt;Path&gt;</code>
              </td>
              <td>Unquoted expansion is split on whitespace.</td>
            </tr>
            <tr>
              <td>
                <code>printf &apos;&lt;%s&gt;\n&apos; &quot;$NAME&quot;</code>
              </td>
              <td>
                <code>&lt;Cyber Path&gt;</code>
              </td>
              <td>Double quotes expand the shell variable but keep one argument.</td>
            </tr>
            <tr>
              <td>
                <code>printf &apos;&lt;%s&gt;\n&apos; &apos;$NAME&apos;</code>
              </td>
              <td>
                <code>&lt;$NAME&gt;</code>
              </td>
              <td>Single quotes suppress expansion and preserve the text literally.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h4 lang="en">Single quotes, double quotes, and no quotes</h4>
      <p lang="en">
        <AnnotatedText text="Single quotes protect every character, so a dollar sign stays a dollar sign. Double quotes allow variable expansion but prevent word splitting and pathname expansion of the result. No quotes allow expansion, splitting, and globbing. Quote characters are syntax: quote removal deletes them before the program starts, so the program receives the value, not the quotes." />
      </p>
      <Code>{`printf '<%s>\\n' '$HOME'   # <$HOME>
printf '<%s>\\n' "$HOME"   # </home/student>
printf '<%s>\\n' $HOME     # usually the same one word`}</Code>
      <p lang="en">
        <AnnotatedText text="Use printf, not echo, when you need to see argument boundaries. Echo joins its arguments with spaces and hides the difference between one string and two arguments. A filename with a space is the classic case: quote it, or the shell may pass two filenames to the program." />
      </p>

      <h4 lang="en">Word splitting and empty values</h4>
      <p lang="en">
        <AnnotatedText text="After parameter and tilde expansion, the shell splits unquoted results on the characters in IFS, which defaults to space, tab, and newline. Quoted results are not split. This is word splitting, and it happens before pathname expansion. Use set -- to count the resulting positional arguments without relying on echo's spacing." />
      </p>
      <Code>{`NAME="Cyber Path"
set -- $NAME;   printf 'argc=%s\\n' "$#"   # argc=2
set -- "$NAME"; printf 'argc=%s\\n' "$#"   # argc=1
EMPTY=""
set -- "$EMPTY"; printf 'argc=%s\\n' "$#"  # argc=1 (empty argument)
set -- $EMPTY;   printf 'argc=%s\\n' "$#"  # argc=0
unset UNSET
set -- "$UNSET"; printf 'argc=%s\\n' "$#"  # argc=1 (undefined becomes empty)
set -- $UNSET;   printf 'argc=%s\\n' "$#"  # argc=0`}</Code>
      <p lang="en">
        <AnnotatedText text="The last two pairs show an important distinction: quoting preserves an empty argument, while an unquoted empty expansion contributes no argument at all. This is why a command can receive an empty string in one case and no argument in another." />
      </p>

      <h4 lang="en">Pathname expansion (globbing)</h4>
      <p lang="en">
        <AnnotatedText text="Pathname expansion is performed by the shell, not by the program. An unquoted glob is replaced with matching existing pathnames before the command runs. * matches any run of characters, ? matches exactly one character, and [1-3] matches one character in that range. The shell sorts the matches; if nothing matches, Bash normally leaves the pattern as literal text unless nullglob is enabled. Quote a pattern when you want the literal star." />
      </p>
      <Code>{`touch file1.txt file2.txt file10.txt report1.txt report2.txt report3.txt
printf '<%s>\\n' *.txt          # all six .txt files, sorted
printf '<%s>\\n' file?.txt      # file1.txt and file2.txt, not file10.txt
printf '<%s>\\n' report[1-3].txt # report1.txt, report2.txt, report3.txt
printf '<%s>\\n' "*.txt"        # literal *.txt`}</Code>
      <p lang="en">
        <AnnotatedText text="Because the expansion happens before the program starts, the program receives the matched names as separate arguments. The program never receives the unexpanded pattern unless the pattern was quoted or no match remained." />
      </p>

      <h4 lang="en">Tilde expansion</h4>
      <p lang="en">
        <AnnotatedText text="An unquoted tilde at the beginning of a word expands to the value of HOME. ~/Documents becomes the Documents directory under the home directory. A quoted tilde is literal, and a tilde in the middle of a word is not expanded in the ordinary case. This is tilde expansion, not variable expansion, although both often produce the same path." />
      </p>
      <Code>{`printf '<%s>\\n' ~
printf '<%s>\\n' ~/Documents
printf '<%s>\\n' "~"   # literal ~`}</Code>

      <h4 lang="en">The expansion order covered in this lesson</h4>
      <ExpansionFlow />
      <p lang="en">
        <AnnotatedText text="Bash performs additional expansion phases, including brace expansion, arithmetic expansion and command substitution. Brace expansion runs before tilde and parameter expansion. This diagram focuses on the phases covered in this lesson, not every phase Bash supports." />
      </p>
      <p lang="en">
        <AnnotatedText text="The order explains the results. Parsing first recognizes quotes and operators. Bash then performs its expansion phases; this lesson covers tilde and parameter expansion. Only unquoted results are split into words, and only unquoted words undergo pathname expansion. Quote removal comes last, and the remaining words become the argument vector passed to the command." />
      </p>
      <p lang="en">
        <AnnotatedText text="A common mistake is to say that the program understands *.txt. It does not: the shell expands the glob first, and the program receives the matching filenames. Another mistake is to think quotes disable every kind of expansion. Double quotes still expand shell variables; single quotes do not. Test both forms instead of memorizing one rule." />
      </p>

      <h4 lang="en">Worked example with a final argument vector</h4>
      <Code>{`NAME="Cyber Path"
touch file1.txt file2.txt
printf '<%s>\\n' "$NAME" file?.txt`}</Code>
      <p lang="en">
        <AnnotatedText text="The command after expansion receives four arguments beyond the command name: the format, Cyber Path as one argument, file1.txt, and file2.txt. The pattern file?.txt matches only the two one-character file names, not file10.txt or the report files from the earlier example. Quote removal deletes the quote characters. If the double quotes around $NAME were removed, Cyber and Path would become two separate arguments; if the glob were quoted, the program would receive the literal pattern." />
      </p>
      <Code>{`<Cyber Path>
<file1.txt>
<file2.txt>`}</Code>

      <details className="shell-prediction">
        <summary>Predict before you reveal: four argument-count questions</summary>
        <div>
          <p lang="en">
            1. <code>NAME=&quot;red team&quot;; set -- $NAME; echo $#</code> — how many arguments?
          </p>
          <p>
            <strong>Answer: 2.</strong> The unquoted value is split at the space.
          </p>
          <p lang="en">
            2. <code>set -- &quot;$NAME&quot;; echo $#</code> — how many arguments?
          </p>
          <p>
            <strong>Answer: 1.</strong> Double quotes preserve the whole value as
            one argument.
          </p>
          <p lang="en">
            3. Files are <code>file1.txt</code>, <code>file2.txt</code>,{" "}
            <code>file10.txt</code>. What does <code>file?.txt</code> match?
          </p>
          <p>
            <strong>Answer: file1.txt and file2.txt.</strong> <code>?</code>{" "}
            matches exactly one character, so file10.txt has too many.
          </p>
          <p lang="en">
            4. <code>printf &apos;&lt;%s&gt;\n&apos; &apos;$HOME&apos;</code> — what
            is printed?
          </p>
          <p>
            <strong>Answer: &lt;$HOME&gt;.</strong> Single quotes suppress
            variable expansion.
          </p>
        </div>
      </details>

      <p className="shell-caption">
        这些示例用于解释真实 Bash；浏览器实验不执行变量、引号、通配符或
        printf。实验支持的命令和边界见下方模型说明。
      </p>
    </div>
  );
}
