import type { LessonSpec } from "./curriculum";
import type { KeyboardLayout } from "./layouts";

/** Deterministic lesson text from the seeded RNG (see the T116 spec). */
export function generateLesson(layout: KeyboardLayout, lesson: LessonSpec, seed: number): string {
  void layout;
  void lesson;
  void seed;
  throw new Error("todo");
}
