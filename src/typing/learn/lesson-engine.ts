/** Lesson engine of the typing path: the cursor stops on errors (ADR-T116-2). */
export type LessonState = {
  readonly target: string;
  readonly cursor: number;
  readonly errors: number;
  readonly keystrokes: number;
  readonly lastError: string | null;
  readonly startedAt: number | null;
  readonly finishedAt: number | null;
};

export function startLesson(target: string): LessonState {
  void target;
  throw new Error("todo");
}

/** `key` is a `KeyboardEvent.key`; keys longer than one char are ignored. */
export function pressKey(state: LessonState, key: string, now: number): LessonState {
  void state;
  void key;
  void now;
  throw new Error("todo");
}

export function lessonAccuracy(state: LessonState): number {
  void state;
  throw new Error("todo");
}

export function lessonWpm(state: LessonState, now: number): number {
  void state;
  void now;
  throw new Error("todo");
}

export function isLessonDone(state: LessonState): boolean {
  void state;
  throw new Error("todo");
}
