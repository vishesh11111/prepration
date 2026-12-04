import { addDays } from "./schedule/dates";

/** SM-2 spaced repetition. grade: 0–5 (≥3 = remembered). */
export function sm2(state: { ease: number; interval: number; reps: number; lapses: number }, grade: number, today: string) {
  let { ease, interval, reps, lapses } = state;
  if (grade < 3) {
    reps = 0;
    interval = 1;
    lapses += 1;
  } else {
    reps += 1;
    interval = reps === 1 ? 1 : reps === 2 ? 3 : Math.round(interval * ease);
  }
  ease = Math.max(1.3, ease + (0.1 - (5 - grade) * (0.08 + (5 - grade) * 0.02)));
  return { ease: Math.round(ease * 100) / 100, interval, reps, lapses, due: addDays(today, interval) };
}
