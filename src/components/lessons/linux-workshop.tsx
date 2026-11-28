import { Lab } from "../labs/labs";
import { ShellExpansion } from "./shell-expansion";

type Node = [id: string, x: number, y: number, label: string, hint: string];
type Diagram = {
  title: string;
  caption: string;
  nodes: Node[];
  edges: [string, string][];
};

const diagrams: Record<string, Diagram> = {
  "lin-case-study": {
    title: "Before you run a command",
    caption:
      "先确认位置，再查看目录，最后判断命令的影响。无法说明目标或影响时，先停下核查。",
    nodes: [
      ["where", 165, 25, "Where am I?", "pwd · 当前目录"],
      ["here", 165, 80, "What is here?", "ls · 查看名称"],
      ["effect", 165, 135, "What will change?", "目标、写入与权限"],
      ["safe", 165, 190, "Safe to execute?", "确认后继续，否则暂停"],
    ],
    edges: [
      ["where", "here"],
      ["here", "effect"],
      ["effect", "safe"],
    ],
  },
  "lin-shell": {
    title: "From keystroke to output",
    caption:
      "终端传递输入，Shell 解析后选择内建命令或外部程序。两条路径都可以请求操作系统服务，输出可回到终端。cd 走内建路径，才能改变当前 Shell 的目录。",
    nodes: [
      ["term", 165, 25, "Terminal emulator", "终端模拟器"],
      ["shell", 165, 80, "Shell", "解析与展开"],
      ["builtin", 82, 135, "Built-in · cd", "当前 Shell"],
      ["external", 248, 135, "External · grep", "另一个进程"],
      ["os", 165, 190, "Operating system", "文件与进程服务"],
      ["out", 165, 245, "Output", "例如回显到终端"],
    ],
    edges: [
      ["term", "shell"],
      ["shell", "builtin"],
      ["shell", "external"],
      ["builtin", "os"],
      ["external", "os"],
      ["os", "out"],
    ],
  },
  "lin-paths": {
    title: "The practice directory tree",
    caption:
      "从根目录 / 找到 home/student/readme.txt。从 student 直接使用 readme.txt，从 projects 用 ../readme.txt；从 log 使用相同相对路径不会找到该文件。",
    nodes: [
      ["root", 165, 25, "/", "根目录"],
      ["home", 82, 80, "home", "用户目录"],
      ["var", 248, 80, "var", "可变数据"],
      ["student", 82, 135, "student", "主目录 ~"],
      ["log", 248, 135, "log", "日志目录"],
      ["readme", 82, 190, "readme.txt", "文件"],
      ["projects", 248, 190, "projects", "目录"],
    ],
    edges: [
      ["root", "home"],
      ["root", "var"],
      ["home", "student"],
      ["var", "log"],
      ["student", "readme"],
      ["student", "projects"],
    ],
  },
  "lin-files": {
    title: "Files before and after a write",
    caption:
      "mkdir 只创建空目录；echo 的简单重定向创建并写入 today.txt；cat 和 ls 分别验证内容和元数据。",
    nodes: [
      ["before", 165, 25, "Before", "notes 不存在"],
      ["mkdir", 165, 80, "mkdir notes", "新增目录项"],
      ["write", 165, 135, "echo … > today.txt", "在 notes 内创建并写入"],
      ["verify", 165, 190, "cat / ls -l", "查看内容 / 元数据"],
    ],
    edges: [
      ["before", "mkdir"],
      ["mkdir", "write"],
      ["write", "verify"],
    ],
  },
  "lin-pipes": {
    title: "Pipe and redirection data flow",
    caption:
      "左侧是管道：命令 A 的 fd 1 进入命令 B 的 fd 0。右侧是另一种配置：只有 fd 1 写入文件，fd 2 仍去终端。图解展示真实 Shell，浏览器不模拟通用管道。",
    nodes: [
      ["a", 82, 25, "Command A", "命令 A"],
      ["c", 248, 25, "Command", "仅重定向 stdout"],
      ["pipe", 82, 80, "stdout → pipe", "fd 1 → 字节流"],
      ["file", 248, 80, "stdout → file", "fd 1 → 文件"],
      ["b", 82, 135, "stdin → Command B", "fd 0 → 命令 B"],
      ["err", 248, 135, "stderr → terminal", "fd 2 → 终端"],
    ],
    edges: [
      ["a", "pipe"],
      ["pipe", "b"],
      ["c", "file"],
    ],
  },
  "lin-safety": {
    title: "Read errors by layer",
    caption:
      "命令找不到先查 Shell 名称查找；对象找不到先查路径；权限拒绝检查父目录及目标；对象类型错误检查输入类型；操作不允许检查所有权和政策。",
    nodes: [
      ["error", 165, 25, "Error message", "先识别失败的层"],
      ["cmd", 82, 80, "Command not found", "名称 / PATH"],
      ["path", 248, 80, "No such file…", "路径 / 引号"],
      ["access", 165, 135, "Permission denied", "父目录 / ACL"],
      ["type", 165, 190, "Is a directory", "对象类型"],
      ["operation", 165, 245, "Operation not permitted", "所有权 / 操作权限"],
    ],
    edges: [
      ["error", "cmd"],
      ["error", "path"],
    ],
  },
  "lin-summary": {
    title: "One command, several layers",
    caption:
      "终端收集输入，Shell 解析，路径查找和权限检查决定能否访问对象；程序执行后通过流输出并返回状态。程序也可在执行期间再次打开文件。",
    nodes: [
      ["input", 165, 25, "Terminal → Shell", "输入与提示符"],
      ["parse", 165, 80, "Command parsing", "拆词与展开"],
      ["path", 165, 135, "Path resolution", "从根或当前目录查找"],
      ["perm", 165, 190, "Permission check", "检查搜索与访问"],
      ["exec", 165, 245, "Program execution", "内建或外部程序"],
      ["io", 165, 300, "Input / Output", "文件描述符与退出状态"],
    ],
    edges: [
      ["input", "parse"],
      ["parse", "path"],
      ["path", "perm"],
      ["perm", "exec"],
      ["exec", "io"],
    ],
  },
};

function LinuxDiagram({ diagram }: { diagram: Diagram }) {
  const height = Math.max(...diagram.nodes.map(([, , y]) => y)) + 29;
  return (
    <figure className="linux-figure">
      <svg role="img" aria-label={diagram.title} viewBox={`0 0 330 ${height}`}>
        {diagram.edges.map(([from, to]) => {
          const [, x1, y1] = diagram.nodes.find(([id]) => id === from)!;
          const [, x2, y2] = diagram.nodes.find(([id]) => id === to)!;
          return (
            <path
              key={`${from}-${to}`}
              d={`M${x1} ${y1 + 20}V${y1 + 28}H${x2}V${y2 - 20}m-3 -4l3 4 3 -4`}
            />
          );
        })}
        {diagram.title === "Read errors by layer" && (
          <path d="M89 25H12V245H89M12 135H89M12 190H89" />
        )}
        {diagram.title === "Pipe and redirection data flow" && (
          <path d="M324 25H328V135H324" />
        )}
        {diagram.nodes.map(([id, x, y, label, hint]) => (
          <g key={id} transform={`translate(${x} ${y})`}>
            <rect x="-76" y="-20" width="152" height="40" rx="6" />
            <text y="-2">{label}</text>
            <text className="linux-figure-hint" y="13">
              {hint}
            </text>
          </g>
        ))}
      </svg>
      <figcaption>
        <strong lang="en">{diagram.title}</strong> · {diagram.caption}
      </figcaption>
    </figure>
  );
}

function PermissionMatrix() {
  const rows = [
    ["Owner", "r", "w", "—"],
    ["Group", "r", "—", "—"],
    ["Others", "—", "—", "—"],
  ];
  return (
    <figure className="linux-figure">
      <svg
        role="img"
        aria-label="Permission matrix for mode 640: owner reads and writes, group reads, others have no access"
        viewBox="0 0 330 156"
      >
        {["Subject", "Read", "Write", "Execute"].map((label, column) => (
          <text key={label} x={46 + column * 79} y="20">
            {label}
          </text>
        ))}
        {rows.map((row, index) =>
          row.map((label, column) => (
            <g
              key={`${index}-${column}`}
              transform={`translate(${46 + column * 79} ${45 + index * 36})`}
            >
              <rect x="-37" y="-13" width="74" height="31" rx="4" />
              <text y="6">{label}</text>
            </g>
          )),
        )}
      </svg>
      <figcaption>
        <strong lang="en">Mode 640</strong> ·
        所有者读写，组只读，其他人无权限。表中的短横线表示未授权。
      </figcaption>
    </figure>
  );
}

function PermissionTable() {
  const rows = [
    ["600", "rw-", "---", "---"],
    ["640", "rw-", "r--", "---"],
    ["755", "rwx", "r-x", "r-x"],
    ["777", "rwx", "rwx", "rwx"],
  ];
  return (
    <div className="shell-table-wrap">
      <table className="permission-table">
        <caption>
          数字模式速查：把每一组 rwx 按 4/2/1 相加。755 在文件上是“可执行”，在目录上是“可搜索”。
        </caption>
        <thead>
          <tr>
            <th scope="col">Mode</th>
            <th scope="col">Owner</th>
            <th scope="col">Group</th>
            <th scope="col">Others</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([mode, owner, group, others]) => (
            <tr key={mode}>
              <th scope="row">{mode}</th>
              <td>{owner}</td>
              <td>{group}</td>
              <td>{others}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function LinuxWorkshop({ section }: { section: string }) {
  const diagram = diagrams[section];
  return (
    <div className="linux-workshop">
      {diagram && <LinuxDiagram diagram={diagram} />}
      {section === "lin-shell" && <ShellExpansion />}
      {section === "lin-permissions" && (
        <>
          <PermissionMatrix />
          <PermissionTable />
        </>
      )}
      {section === "lin-paths" && (
        <>
          <p>
            <a href="/labs#lab-terminal">在互动实验中心打开独立终端</a>
          </p>
          <Lab id="terminal" />
        </>
      )}
      {(section === "lin-files" || section === "lin-permissions") && (
        <p>
          <a href="#lab-terminal">返回本课终端 · 保留当前模拟文件</a>
        </p>
      )}
    </div>
  );
}
