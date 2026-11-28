"use client";
import { useMemo, useState } from "react";
import {
  defaultOsProcesses,
  simulate,
  type OsAlgorithm,
  type OsProcess,
} from "../../lib/os-sim";
import { useLabReady } from "./use-lab-ready";

import { SchedulerTimeline } from "./scheduler-timeline";

export function OsLab({ id = "os-sim" }: { id?: string }) {
  const [processes, setProcesses] = useState<OsProcess[]>(defaultOsProcesses);
  const [algorithm, setAlgorithm] = useState<OsAlgorithm>("fcfs");
  const [quantum, setQuantum] = useState(2);
  const [visible, setVisible] = useState(0);
  const [prediction, setPrediction] = useState("");
  const ready = useLabReady();

  const result = useMemo(
    () => simulate(processes, algorithm, quantum),
    [processes, algorithm, quantum],
  );
  const total = result.timeline.length;
  const done = visible >= total && total > 0;
  const shown = result.timeline.slice(0, visible);
  const executed = new Map<string, number>();
  for (const slice of shown) {
    if (slice.pid) executed.set(slice.pid, (executed.get(slice.pid) ?? 0) + 1);
  }

  function updateProcess(
    index: number,
    field: "arrival" | "burst",
    value: number,
  ) {
    setProcesses((current) =>
      current.map((p, i) =>
        i === index
          ? {
              ...p,
              [field]: Math.min(
                8,
                Math.max(field === "arrival" ? 0 : 1, Math.floor(value) || 0),
              ),
            }
          : p,
      ),
    );
    setVisible(0);
    setPrediction("");
  }

  function changeAlgorithm(next: OsAlgorithm) {
    setAlgorithm(next);
    setVisible(0);
    setPrediction("");
  }

  return (
    <div
      role="group"
      id={id}
      aria-label="OS scheduler lab"
      onFocusCapture={(event) => {
        const target = event.target;
        if (
          !(target instanceof HTMLElement) ||
          !window.matchMedia("(max-width: 600px)").matches
        )
          return;
        const sidebar = document
          .querySelector(".sidebar")
          ?.getBoundingClientRect();
        const chapters = document
          .querySelector(".chapter-controls")
          ?.getBoundingClientRect();
        const rect = target.getBoundingClientRect();
        const top = chapters && chapters.top <= 1 ? chapters.bottom : 0;
        const bottom = sidebar?.top ?? window.innerHeight;
        // For tall scroll regions, keep the active entry edge in view.
        if (rect.top < top || Math.min(rect.bottom, rect.top + 44) > bottom)
          target.scrollIntoView({ block: "center", inline: "nearest" });
      }}
    >
      <h3 lang="en">Scheduler: share one CPU</h3>
      <p lang="en">
        Three processes arrive at times 0, 1 and 2 by default. Edit their
        arrival and CPU burst times, choose a policy, predict which finishes
        first, then advance the clock one unit at a time.
      </p>

      <div className="device-buttons scheduler-policies">
        <button
          aria-pressed={algorithm === "fcfs"}
          className={algorithm === "fcfs" ? "selected" : ""}
          disabled={!ready}
          onClick={() => changeAlgorithm("fcfs")}
        >
          FCFS 先来先服务
        </button>
        <button
          aria-pressed={algorithm === "rr"}
          className={algorithm === "rr" ? "selected" : ""}
          disabled={!ready}
          onClick={() => changeAlgorithm("rr")}
        >
          Round Robin 时间片轮转
        </button>
        <label>
          时间片
          <select
            aria-label="时间片长度"
            value={quantum}
            disabled={!ready || algorithm !== "rr"}
            onChange={(e) => {
              setQuantum(Number(e.target.value));
              setVisible(0);
              setPrediction("");
            }}
          >
            {[1, 2, 3, 4].map((q) => (
              <option key={q} value={q}>
                {q}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="device-buttons">
        {processes.map((p, index) => (
          <div key={p.id} className="scheduler-inputs">
            <label>
              {p.name} 需要
              <input
                aria-label={`${p.name} burst time`}
                disabled={!ready}
                type="number"
                min={1}
                max={8}
                value={p.burst}
                onChange={(e) =>
                  updateProcess(index, "burst", Number(e.target.value))
                }
              />
              个 CPU 时间单位
            </label>
            <label>
              到达时间
              <input
                aria-label={`${p.name} arrival time`}
                type="number"
                min={0}
                max={8}
                disabled={!ready}
                value={p.arrival}
                onChange={(e) =>
                  updateProcess(index, "arrival", Number(e.target.value))
                }
              />
            </label>
          </div>
        ))}
      </div>

      <label>
        预测：谁先完成？
        <select
          aria-label="预测先完成的进程"
          disabled={!ready}
          value={prediction}
          onChange={(e) => {
            setPrediction(e.target.value);
            setVisible(0);
          }}
        >
          <option value="">先作预测</option>
          {processes.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </label>

      <SchedulerTimeline slices={shown} label="CPU timeline" />
      <div className="device-buttons" style={{ marginTop: 12 }}>
        <button
          onClick={() => setVisible((v) => Math.min(total, v + 1))}
          disabled={!ready || !prediction || done}
        >
          下一步
        </button>
        <button
          className="primary"
          onClick={() => setVisible(total)}
          disabled={!ready || !prediction || done}
        >
          运行到结束
        </button>
        <button
          onClick={() => {
            setProcesses(defaultOsProcesses());
            setAlgorithm("fcfs");
            setQuantum(2);
            setVisible(0);
            setPrediction("");
          }}
          disabled={!ready}
        >
          重置实验
        </button>
      </div>

      <p className="lab-observation" aria-live="polite">
        状态：t={Math.min(visible, total)} / {total} · 策略=
        {algorithm === "fcfs" ? "FCFS" : `RR(q=${quantum})`} · 已执行{" "}
        {processes
          .map((p) => `${p.id}:${executed.get(p.id) ?? 0}/${p.burst}`)
          .join(" ")}
      </p>

      {done && (
        <div role="status" lang="en">
          <p>
            First to finish:{" "}
            {processes.find((p) => p.id === result.order[0])?.name ?? "none"}
            {prediction === ""
              ? " (no prediction recorded)"
              : prediction === result.order[0]
                ? " — prediction correct."
                : " — prediction did not match."}
          </p>
          <p>
            Average waiting time: {result.avgWaiting.toFixed(2)} time units. Per
            process:{" "}
            {processes
              .map((p) => `${p.id} waited ${result.waiting[p.id]}`)
              .join(", ")}
            .
          </p>
          {algorithm === "rr" && (
            <p>
              Round Robin rotates the ready queue. It can improve first
              response, but every switch costs overhead that this model does not
              count.
            </p>
          )}
        </div>
      )}

      <details className="scheduler-definitions">
        <summary>如何读懂调度指标</summary>
        <dl>
          <dt>Waiting time · 等待时间</dt>
          <dd>
            在就绪队列里等待 CPU 的总时间。本实验无 I/O
            等待，因此等于周转时间减去 CPU 执行时间。
          </dd>
          <dt>Turnaround time · 周转时间</dt>
          <dd>完成时刻 − 到达时刻。</dd>
          <dt>Response time · 响应时间</dt>
          <dd>
            首次运行时刻 − 到达时刻。若在 t=1 到达并立即运行，响应时间是 0。
          </dd>
        </dl>
      </details>
      <p className="scheduler-scroll-hint muted">
        窄屏如有隐藏列，可横向滑动查看。
      </p>
      <div
        className="scheduler-table"
        tabIndex={0}
        role="region"
        aria-label="调度指标表，可横向滚动"
      >
        <table lang="en">
          <caption>Observed results · time units</caption>
          <thead>
            <tr>
              <th scope="col">Task</th>
              <th scope="col">Finish</th>
              <th scope="col">Wait</th>
              <th scope="col">Turnaround</th>
              <th scope="col">Response</th>
            </tr>
          </thead>
          <tbody>
            {processes.map((p) => {
              const first = shown.find((slice) => slice.pid === p.id);
              const complete = !!first && (executed.get(p.id) ?? 0) === p.burst;
              return (
                <tr key={p.id}>
                  <th scope="row">{p.id}</th>
                  <td>{complete ? result.completion[p.id] : "—"}</td>
                  <td>{complete ? result.waiting[p.id] : "—"}</td>
                  <td>{complete ? result.turnaround[p.id] : "—"}</td>
                  <td>{first ? result.response[p.id] : "—"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="caption">
        简化模型：单核、无 I/O、无上下文切换开销、同时到达按进程 ID
        排序，时间片结束时先接纳新到达任务，再将未完成的任务放回队尾。真实调度器还会考虑优先级、I/O
        等待与多核负载均衡。
      </p>
    </div>
  );
}
