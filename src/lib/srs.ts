import type { ReviewGrade, ReviewState } from "./types";

const gradeIntervals: Record<ReviewGrade, number> = {
  again: 0,
  hard: 1,
  good: 2.5,
  easy: 4,
};

export function initialReviewState(cardId: string): ReviewState {
  return {
    cardId,
    due: new Date().toISOString(),
    intervalDays: 0,
    ease: 2.5,
    reviews: 0,
    lapses: 0,
  };
}

export function scheduleReview(state: ReviewState, grade: ReviewGrade, now = new Date()): ReviewState {
  const next = new Date(now);
  let ease = state.ease;
  let intervalDays = state.intervalDays;
  let lapses = state.lapses;

  if (grade === "again") {
    ease = Math.max(1.3, ease - 0.2);
    intervalDays = 0;
    lapses += 1;
    next.setMinutes(next.getMinutes() + 10);
  } else if (state.reviews === 0) {
    intervalDays = gradeIntervals[grade];
    ease += grade === "easy" ? 0.15 : grade === "hard" ? -0.15 : 0;
    next.setDate(next.getDate() + Math.max(1, Math.round(intervalDays)));
  } else {
    const modifier = grade === "hard" ? 1.2 : grade === "good" ? ease : ease * 1.35;
    ease = Math.max(1.3, ease + (grade === "easy" ? 0.15 : grade === "hard" ? -0.15 : 0));
    intervalDays = Math.max(1, Math.round(Math.max(state.intervalDays, 1) * modifier));
    next.setDate(next.getDate() + intervalDays);
  }

  return {
    ...state,
    due: next.toISOString(),
    intervalDays,
    ease,
    reviews: state.reviews + 1,
    lapses,
    lastGrade: grade,
  };
}

export function isDue(state: ReviewState) {
  return new Date(state.due).getTime() <= Date.now();
}
