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
  return {
    target,
    cursor: 0,
    errors: 0,
    keystrokes: 0,
    lastError: null,
    startedAt: null,
    finishedAt: null,
  };
}

/** `key` is a `KeyboardEvent.key`; keys longer than one char are ignored. */
export function pressKey(state: LessonState, key: string, now: number): LessonState {
  if (key.length !== 1 || isLessonDone(state)) return state;
  const startedAt = state.startedAt ?? now;
  if (key === state.target[state.cursor]) {
    const cursor = state.cursor + 1;
    return {
      ...state,
      cursor,
      keystrokes: state.keystrokes + 1,
      lastError: null,
      startedAt,
      finishedAt: cursor === state.target.length ? now : null,
    };
  }
  return {
    ...state,
    errors: state.errors + 1,
    keystrokes: state.keystrokes + 1,
    lastError: key,
    startedAt,
  };
}

export function lessonAccuracy(state: LessonState): number {
  return state.keystrokes === 0 ? 1 : state.cursor / state.keystrokes;
}

export function lessonWpm(state: LessonState, now: number): number {
  if (state.startedAt === null) return 0;
  const minutes = ((state.finishedAt ?? now) - state.startedAt) / 60000;
  return minutes > 0 ? state.cursor / 5 / minutes : 0;
}

export function isLessonDone(state: LessonState): boolean {
  return state.cursor === state.target.length;
}
