import type { TrainingEvent } from "../../stats/event";

export type WeekSummary = {
  /** Days with training among the last seven, 0..7. */
  readonly activeDays: number;
  /** Labels of up to three weakest skills. */
  readonly weakest: readonly string[];
  /** Change in accuracy against the previous week, in whole points. */
  readonly trend: number | null;
};

export function weekSummary(_input: {
  readonly events: readonly TrainingEvent[];
  readonly now: number;
  readonly dayKey: (ms: number) => string;
  readonly labelOfKc: (kc: string) => string;
}): WeekSummary {
  throw new Error("todo");
}

export function trendText(_trend: number | null): string {
  throw new Error("todo");
}

export function weakestText(_weakest: readonly string[]): string {
  throw new Error("todo");
}

export function daysText(_activeDays: number): string {
  throw new Error("todo");
}
