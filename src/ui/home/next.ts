import type { Mode } from "../../modes";
import type { DailyPlan } from "../../stats/recommend";
import type { DailySessionRecord } from "../../storage/adaptive";

export type NextTraining =
  | {
      readonly kind: "daily";
      readonly title: string;
      readonly reason: string;
      readonly minutes: number;
    }
  | {
      readonly kind: "last";
      readonly mode: Mode;
      readonly title: string;
      readonly reason: string;
      readonly minutes: number;
    };

export const DAILY_DONE_REASON = "Treino do dia concluído hoje. Repita o último treino.";

export function nextTraining(_input: {
  readonly plan: DailyPlan;
  readonly dailySessions: readonly DailySessionRecord[];
  readonly lastMode: Mode;
  readonly lastModeLabel: string;
  readonly durationS: number;
  readonly now: number;
  readonly dayKey: (ms: number) => string;
}): NextTraining {
  throw new Error("todo");
}

export function durationText(_minutes: number): string {
  throw new Error("todo");
}
