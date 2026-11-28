import type { Slice } from "../../lib/os-sim";

const tasks: Record<string, { label: string; fill: string }> = {
  p1: { label: "Build", fill: "#5eead4" },
  p2: { label: "Video call", fill: "#93c5fd" },
  p3: { label: "Indexer", fill: "#fcd34d" },
};

function executionIntervals(slices: Slice[]) {
  const intervals: { start: number; end: number; pid: Slice["pid"] }[] = [];
  for (const { t, pid } of slices) {
    const last = intervals.at(-1);
    if (last && last.pid === pid && last.end === t) last.end++;
    else intervals.push({ start: t, end: t + 1, pid });
  }
  return intervals;
}

export function SchedulerTimeline({
  slices,
  label,
}: {
  slices: Slice[];
  label: string;
}) {
  const intervals = executionIntervals(slices);
  if (!intervals.length)
    return <p className="muted">推进时钟以显示 CPU 执行记录。</p>;
  const ticks = [...intervals.map(({ start }) => start), intervals.at(-1)!.end];
  const x = (t: number) => 16 + t * 32;
  const width = Math.max(312, x(ticks.at(-1)!) + 16);
  const summary = intervals
    .map(
      ({ start, end, pid }) =>
        `${start}–${end} ${pid?.toUpperCase() ?? "idle"}`,
    )
    .join(", ");
  return (
    <figure className="scheduler-timeline">
      <figcaption>
        {label} · CPU 时间单位。窄屏可横向滑动查看完整时间轴。
      </figcaption>
      <div
        className="scheduler-axis-scroll"
        role="region"
        aria-label={`${label}，可横向滚动`}
        tabIndex={0}
      >
        <svg
          viewBox={`0 0 ${width} 66`}
          style={{ minWidth: width }}
          role="img"
          aria-label={`${label}: ${summary}`}
        >
          <path
            d={`M16 44H${x(ticks.at(-1)!)}`}
            stroke="currentColor"
            opacity=".35"
          />
          {intervals.map(({ start, end, pid }) => (
            <g key={start} className="motion-reveal">
              <rect
                x={x(start)}
                y="5"
                width={x(end) - x(start) - 2}
                height="32"
                rx="5"
                fill={tasks[pid ?? ""]?.fill ?? "var(--raised)"}
              />
              <text
                x={(x(start) + x(end) - 2) / 2}
                y="25"
                textAnchor="middle"
                fill={pid ? "#04120f" : "currentColor"}
              >
                {pid?.toUpperCase() ?? "idle"}
              </text>
            </g>
          ))}
          {ticks.map((t) => (
            <g key={t}>
              <path d={`M${x(t)} 42v5`} stroke="currentColor" />
              <text x={x(t)} y="60" textAnchor="middle">
                {t}
              </text>
            </g>
          ))}
        </svg>
      </div>
      <ul className="scheduler-legend" aria-label="进程图例">
        {Object.entries(tasks).map(([pid, task]) => (
          <li key={pid}>
            <span style={{ background: task.fill }} aria-hidden="true" />
            {pid.toUpperCase()} {task.label}
          </li>
        ))}
      </ul>
    </figure>
  );
}
