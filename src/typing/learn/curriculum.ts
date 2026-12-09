import type { KeyboardLayout } from "./layouts";

/** Every target of the path lives here (owner decisions of T116). */
export const LESSON_ACCURACY_TARGET = 0.95;
export const UNIT_TEST_ACCURACY_TARGET = 0.97;
export const LESSON_LENGTH = 40;
export const UNIT_WPM_TARGETS: Readonly<Partial<Record<UnitId, number>>> = {
  "cp-1": 15,
  "cp-2": 20,
  final: 30,
};

export type UnitId =
  | "home-row"
  | "index"
  | "top-1"
  | "top-2"
  | "bottom"
  | "shift"
  | "numbers"
  | "punctuation"
  | "cp-1"
  | "cp-2"
  | "final";

export type LessonKind = "new-keys" | "practice" | "unit-test";

export type LessonSpec = {
  readonly id: string;
  readonly title: string;
  readonly kind: LessonKind;
  /** New keys of this lesson (new-keys) or of the unit (practice, unit-test). */
  readonly focusKeys: readonly string[];
  /** Every key seen up to and including this lesson, without the space. */
  readonly keys: readonly string[];
  readonly accuracyTarget: number;
  readonly wpmTarget: number | null;
};

export type UnitSpec = {
  readonly id: UnitId;
  readonly title: string;
  readonly lessons: readonly LessonSpec[];
};

export type LessonResult = { readonly accuracy: number; readonly wpm: number };

export function curriculum(layout: KeyboardLayout): readonly UnitSpec[] {
  void layout;
  throw new Error("todo");
}

export function lessonPassed(lesson: LessonSpec, result: LessonResult): boolean {
  void lesson;
  void result;
  throw new Error("todo");
}

export function isLessonUnlocked(
  units: readonly UnitSpec[],
  lessonId: string,
  passed: ReadonlySet<string>,
): boolean {
  void units;
  void lessonId;
  void passed;
  throw new Error("todo");
}

export function nextLesson(
  units: readonly UnitSpec[],
  passed: ReadonlySet<string>,
): LessonSpec | null {
  void units;
  void passed;
  throw new Error("todo");
}
