import { expect, it } from "vitest";
import {
  formatQuizScore,
  includeQuiz,
  matchingLatest,
} from "../src/lib/quiz-scores";
import type { CourseQuizScores } from "../src/lib/quiz-scores";

it("formats the recorded denominator and falls back without guessing", () => {
  for (const [score, total, display] of [
    [5, 5, "100"],
    [4, 5, "80"],
    [5, 7, "71.4"],
    [7, 7, "100"],
  ] as const)
    expect(
      formatQuizScore({
        id: "a",
        lessonId: "os",
        at: "2026-11-26T01:00:00Z",
        score,
        total,
      }),
    ).toBe(`${score} / ${total} · ${display}%`);
  expect(formatQuizScore(undefined, 5)).toBe("5 题正确（总题数未知）");
  expect(formatQuizScore()).toBe("—");
});

it("ranks exact percentages, independently of latest and points", () => {
  const scores = new Map<string, CourseQuizScores>();
  const make = (id: string, score: number, total: number, day: number) => ({
    id,
    lessonId: "os",
    score,
    total,
    at: `2026-11-${day}T01:00:00Z`,
  });
  const latest = make("recent", 6, 7, 26);
  const older = make("perfect", 5, 5, 25);
  [latest, older, make("older-perfect", 7, 7, 24)].forEach((a) =>
    includeQuiz(scores, a),
  );
  expect(scores.get("os")).toEqual({ latest, best: older });
  expect(matchingLatest(latest, 6, latest.at)).toBe(latest);
  expect(matchingLatest(latest, 5, "2026-11-27T01:00:00Z")).toBeUndefined();
});
