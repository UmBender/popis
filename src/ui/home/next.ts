import { curriculum, nextLesson } from "../../typing/learn/curriculum";
import type { Mode } from "../../modes";
import type { DailyPlan } from "../../stats/recommend";
import type { DailySessionRecord } from "../../storage/adaptive";
import type { TypingLearnProgress } from "../../storage/typing-learn";

export type DailyBlockSummary = {
  readonly title: string;
  readonly durationMin: number;
};

/** The first lesson of the unit that follows a closed unit of the typing path (T118). */
export type PathStep = {
  readonly unitId: string;
  readonly unitTitle: string;
  readonly lessonId: string;
  readonly lessonTitle: string;
};

export type NextTraining =
  | {
      readonly kind: "path";
      readonly title: string;
      readonly reason: string;
      readonly minutes: number;
      readonly blocks: readonly DailyBlockSummary[];
    }
  | {
      readonly kind: "daily";
      readonly title: string;
      readonly reason: string;
      readonly minutes: number;
      readonly blocks: readonly DailyBlockSummary[];
    }
  | {
      readonly kind: "last";
      readonly mode: Mode;
      readonly title: string;
      readonly reason: string;
      readonly minutes: number;
      readonly doneToday: boolean;
      readonly blocks: readonly DailyBlockSummary[];
    };

export const DAILY_DONE_REASON = "Treino do dia concluído hoje. Repita o último treino.";

export function pathStep(progress: TypingLearnProgress): PathStep | null {
  const units = curriculum(progress.layout);
  const next = nextLesson(units, new Set(progress.passed[progress.layout]));
  if (next === null) return null;
  const at = units.findIndex((u) => u.lessons[0]?.id === next.id);
  const unit = units[at];
  if (at < 1 || unit === undefined) return null;
  return {
    unitId: unit.id,
    unitTitle: unit.title,
    lessonId: next.id,
    lessonTitle: next.title,
  };
}

export function nextTraining(input: {
  readonly pathStep?: PathStep | null;
  readonly plan: DailyPlan;
  readonly dailySessions: readonly DailySessionRecord[];
  readonly lastMode: Mode;
  readonly lastModeLabel: string;
  readonly durationS: number;
  readonly now: number;
  readonly dayKey: (ms: number) => string;
}): NextTraining {
  const { plan, dailySessions, now, dayKey } = input;
  const today = dayKey(now);
  if (input.pathStep != null) {
    return {
      kind: "path",
      title: `Trilha: ${input.pathStep.unitTitle}`,
      reason: `Unidade anterior concluída. Próxima: ${input.pathStep.unitTitle}, ${input.pathStep.lessonTitle}.`,
      minutes: 5,
      blocks: [],
    };
  }
  const first = plan.blocks[0];
  let latestToday: DailySessionRecord | undefined;
  for (const r of dailySessions) {
    if (
      dayKey(r.finishedAt) === today &&
      (latestToday === undefined || r.finishedAt >= latestToday.finishedAt)
    ) {
      latestToday = r;
    }
  }
  if (first === undefined || latestToday !== undefined) {
    return {
      kind: "last",
      mode: input.lastMode,
      title: input.lastModeLabel,
      reason: DAILY_DONE_REASON,
      minutes: Math.max(1, Math.round(input.durationS / 60)),
      doneToday: latestToday !== undefined,
      blocks: latestToday?.blocks ?? [],
    };
  }
  const newline = first.reason.indexOf("\n");
  return {
    kind: "daily",
    title: first.title,
    reason: newline === -1 ? first.reason : first.reason.slice(0, newline),
    minutes: plan.estimatedMinutes,
    blocks: plan.blocks.map((b) => ({
      title: b.title,
      durationMin: Math.max(1, Math.round(b.durationS / 60)),
    })),
  };
}

export function durationText(minutes: number): string {
  return `${minutes} min`;
}
