import type { ReactNode } from "react";

export type CurriculumTrackUnit = {
  readonly id: string;
  readonly number: number;
  readonly title: string;
  readonly lessons: readonly { readonly id: string; readonly title: string }[];
};

export type CurriculumTrackProps = {
  readonly units: readonly CurriculumTrackUnit[];
  readonly completedSet: ReadonlySet<string>;
  readonly onSelectLesson: (lessonId: string) => void;
};

/** Shared Aprender track of Vim, GDB, Shell and Regex: Continuar bar plus LearnTrack bands (T139). */
export function CurriculumTrack(props: CurriculumTrackProps): ReactNode {
  void props;
  throw new Error("todo");
}
