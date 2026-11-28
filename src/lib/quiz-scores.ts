import type { QuizAttempt } from "../types";

export type Score = Pick<
  QuizAttempt,
  "id" | "lessonId" | "at" | "score" | "total"
>;
export type CourseQuizScores = { latest: Score; best: Score };

function isNewer(a: Score, b: Score) {
  const delta = Date.parse(a.at) - Date.parse(b.at);
  return delta > 0 || (delta === 0 && a.id > b.id);
}

// Compare actual instants, including imported timestamps with offsets.
export function includeQuiz(
  scores: Map<string, CourseQuizScores>,
  attempt: Score,
) {
  const { id, lessonId, at, score, total } = attempt;
  const value = { id, lessonId, at, score, total };
  const course = scores.get(lessonId);
  if (!course) {
    scores.set(lessonId, { latest: value, best: value });
    return;
  }
  if (isNewer(value, course.latest)) course.latest = value;
  const difference = score * course.best.total - course.best.score * total;
  if (difference > 0 || (difference === 0 && isNewer(value, course.best)))
    course.best = value;
}

export function quizPercent({ score, total }: Pick<Score, "score" | "total">) {
  return Math.round((score * 1000) / total) / 10;
}

export function formatQuizScore(attempt?: Score, legacy?: number | null) {
  if (attempt) {
    const percent = quizPercent(attempt);
    return `${attempt.score} / ${attempt.total} · ${percent}%`;
  }
  return legacy == null ? "—" : `${legacy} 题正确（总题数未知）`;
}

export function matchingLatest(
  attempt?: Score,
  latest?: number | null,
  lastQuizAt?: string,
) {
  if (!attempt || latest == null || !lastQuizAt) return attempt;
  return Date.parse(lastQuizAt) > Date.parse(attempt.at) ||
    (Date.parse(lastQuizAt) === Date.parse(attempt.at) &&
      latest !== attempt.score)
    ? undefined
    : attempt;
}
