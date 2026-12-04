import type { ReactNode } from "react";

// T77 (ADR-T77-1): every lesson runs in three steps, Entender → Ver → Praticar.

export type LessonStep = "entender" | "ver" | "praticar";

export const LESSON_STEPS: readonly LessonStep[] = ["entender", "ver", "praticar"];

export const STEP_LABELS: Readonly<Record<LessonStep, string>> = {
  entender: "Entender",
  ver: "Ver",
  praticar: "Praticar",
};

export type LessonStepsProps = {
  readonly done: boolean;
  readonly entender: ReactNode;
  readonly ver: ReactNode;
  readonly praticar: ReactNode;
};

export function initialLessonStep(done: boolean): LessonStep {
  void done;
  throw new Error("todo");
}

export function LessonSteps(props: LessonStepsProps): ReactNode {
  void props;
  throw new Error("todo");
}
