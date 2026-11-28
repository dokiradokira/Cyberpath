import { expect, it } from "vitest";
import {
  defaultOsProcesses,
  simulate,
  simulateFcfs,
  simulateRoundRobin,
} from "../src/lib/os-sim";

it("runs first come first served to completion in arrival order", () => {
  const result = simulateFcfs(defaultOsProcesses());
  expect(result.order).toEqual(["p1", "p2", "p3"]);
  expect(result.completion).toEqual({ p1: 5, p2: 8, p3: 9 });
  expect(result.waiting.p2).toBe(4);
  expect(result.waiting.p3).toBe(6);
  expect(result.avgWaiting).toBeCloseTo(10 / 3, 5);
  expect(result.timeline).toHaveLength(9);
  expect(result.timeline.every((slice) => slice.pid !== null)).toBe(true);
});

it("rotates the queue under round robin and lets a short job finish first", () => {
  const result = simulateRoundRobin(defaultOsProcesses(), 2);
  expect(result.order[0]).toBe("p3");
  expect(result.timeline).toHaveLength(9);
  const quantumThree = simulateRoundRobin(defaultOsProcesses(), 3);
  expect(quantumThree.order[0]).toBe("p2");
  expect(quantumThree.timeline).not.toEqual(result.timeline);
});

it("keeps inputs immutable and handles idle time and empty input", () => {
  const processes = defaultOsProcesses();
  const before = JSON.parse(JSON.stringify(processes));
  simulate(processes, "rr", 2);
  expect(processes).toEqual(before);
  const idle = simulateFcfs([{ id: "p1", name: "Solo", arrival: 3, burst: 2 }]);
  expect(idle.timeline.slice(0, 3)).toEqual([
    { t: 0, pid: null },
    { t: 1, pid: null },
    { t: 2, pid: null },
  ]);
  expect(simulate([], "fcfs").timeline).toEqual([]);
});

it("treats a quantum below one as one time unit", () => {
  const result = simulate(defaultOsProcesses(), "rr", 0);
  expect(result.timeline.length).toBe(9);
  expect(result.order).toHaveLength(3);
});

it("shows idle ticks before the first delayed Round Robin arrival", () => {
  const result = simulateRoundRobin([
    { id: "p1", name: "Solo", arrival: 2, burst: 1 },
  ]);
  expect(result.timeline).toEqual([
    { t: 0, pid: null },
    { t: 1, pid: null },
    { t: 2, pid: "p1" },
  ]);
  expect(result.completion.p1).toBe(3);
  expect(result.waiting.p1).toBe(0);
});

const policyCases = [
  [
    "FCFS",
    "fcfs",
    1,
    "111112223",
    [5, 8, 9],
    [0, 4, 6],
    [5, 7, 7],
    [0, 4, 6],
    10 / 3,
  ],
  [
    "RR q=1",
    "rr",
    1,
    "121321211",
    [9, 7, 4],
    [4, 3, 1],
    [9, 6, 2],
    [0, 0, 1],
    8 / 3,
  ],
  [
    "RR q=2",
    "rr",
    2,
    "112231121",
    [9, 8, 5],
    [4, 4, 2],
    [9, 7, 3],
    [0, 1, 2],
    10 / 3,
  ],
  [
    "RR q=3",
    "rr",
    3,
    "111222311",
    [9, 6, 7],
    [4, 2, 4],
    [9, 5, 5],
    [0, 2, 4],
    10 / 3,
  ],
  [
    "RR q=4",
    "rr",
    4,
    "111122231",
    [9, 7, 8],
    [4, 3, 5],
    [9, 6, 6],
    [0, 3, 5],
    4,
  ],
] as const;

it.each(policyCases)(
  "%s matches the independently traced execution and metrics",
  (_, algorithm, quantum, trace, end, wait, turn, response, mean) => {
    const result = simulate(defaultOsProcesses(), algorithm, quantum);
    expect(result.timeline.map(({ pid }) => pid?.slice(1)).join("")).toBe(
      trace,
    );
    const values = (metric: Record<string, number>) =>
      ["p1", "p2", "p3"].map((id) => metric[id]);
    expect(values(result.completion)).toEqual(end);
    expect(values(result.waiting)).toEqual(wait);
    expect(values(result.turnaround)).toEqual(turn);
    expect(values(result.response)).toEqual(response);
    expect(result.avgWaiting).toBeCloseTo(mean);
  },
);

it("leaves the CPU idle between FCFS jobs separated by an arrival gap", () => {
  const result = simulateFcfs([
    { id: "p1", name: "Early", arrival: 0, burst: 1 },
    { id: "p2", name: "Late", arrival: 3, burst: 1 },
  ]);
  expect(result.timeline.map(({ pid }) => pid)).toEqual([
    "p1",
    null,
    null,
    "p2",
  ]);
  expect(result.waiting).toEqual({ p1: 0, p2: 0 });
});
