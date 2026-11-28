"use client";
import { useEffect, useState } from "react";
import { useLearning } from "../components/learning-provider";
import type { CourseQuizScores } from "../lib/quiz-scores";

export function useQuizScores() {
  const { repository, revision } = useLearning();
  const [snapshot, setSnapshot] = useState<{
    repository: typeof repository;
    revision: typeof revision;
    scores: Map<string, CourseQuizScores>;
  }>();
  useEffect(() => {
    if (!repository) return;
    let active = true;
    repository
      .quizScores()
      .then((scores) => {
        if (active) setSnapshot({ repository, revision, scores });
      })
      .catch(() => {
        if (active) setSnapshot({ repository, revision, scores: new Map() });
      });
    return () => {
      active = false;
    };
  }, [repository, revision]);
  return snapshot &&
    snapshot.repository === repository &&
    snapshot.revision === revision
    ? snapshot.scores
    : undefined;
}
