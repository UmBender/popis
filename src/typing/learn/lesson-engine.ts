import { composition, deadCharFor } from "./accents";
import { keyStroke, type KeyboardLayout } from "./layouts";

export type ShiftCode = "ShiftLeft" | "ShiftRight";

export type LessonConstraintError =
  | { readonly kind: "anchor-released"; readonly anchorKey: string }
  | { readonly kind: "same-hand-shift"; readonly requiredShift: ShiftCode };

export type PressKeyOptions = {
  readonly layout?: KeyboardLayout;
  readonly anchorKey?: string;
  readonly oppositeShift?: boolean;
  readonly heldKeys?: ReadonlySet<string>;
  readonly activeShifts?: ReadonlySet<ShiftCode>;
};

/** Lesson engine of the typing path: the cursor stops on errors (ADR-T116-2). */
export type LessonState = {
  readonly target: string;
  readonly cursor: number;
  readonly errors: number;
  readonly keystrokes: number;
  readonly lastError: string | null;
  readonly startedAt: number | null;
  readonly finishedAt: number | null;
  /** The right dead key of the accented char at the cursor was typed (ADR-T119-1). */
  readonly deadPending: boolean;
  readonly constraintError?: LessonConstraintError;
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
    deadPending: false,
  };
}

/** Returns the opposite-hand Shift required to type `ch`, or null when unshifted. */
export function requiredShiftFor(layout: KeyboardLayout, ch: string): ShiftCode | null {
  const stroke = keyStroke(layout, ch);
  if (stroke === null || !stroke.shift) return null;
  if (stroke.finger.startsWith("left-")) return "ShiftRight";
  if (stroke.finger.startsWith("right-")) return "ShiftLeft";
  return null;
}

/** `key` is a `KeyboardEvent.key`; keys longer than one char are ignored. */
export function pressKey(
  state: LessonState,
  key: string,
  now: number,
  options?: PressKeyOptions,
): LessonState {
  if (key.length !== 1 || isLessonDone(state)) return state;
  const anchorKey = options?.anchorKey;
  if (anchorKey !== undefined && key.toLowerCase() === anchorKey.toLowerCase()) {
    return state;
  }
  const startedAt = state.startedAt ?? now;
  const layout = options?.layout ?? "abnt2";
  const expectedChar = state.target[state.cursor]!;
  const accented = composition("abnt2", expectedChar) !== null;

  const fail = (constraintError?: LessonConstraintError): LessonState => ({
    target: state.target,
    cursor: state.cursor,
    errors: state.errors + 1,
    keystrokes: state.keystrokes + 1,
    lastError: key,
    startedAt,
    finishedAt: state.finishedAt,
    deadPending: accented ? false : state.deadPending,
    ...(constraintError === undefined ? {} : { constraintError }),
  });

  if (anchorKey !== undefined) {
    const held = options?.heldKeys;
    const anchorHeld =
      (held?.has(anchorKey) ?? false) || (held?.has(anchorKey.toLowerCase()) ?? false);
    if (!anchorHeld) {
      return fail({ kind: "anchor-released", anchorKey });
    }
  }

  if (key === expectedChar && (!accented || state.deadPending)) {
    if (options?.oppositeShift) {
      const required = requiredShiftFor(layout, expectedChar);
      if (required !== null) {
        const active = options.activeShifts;
        const wrongShift: ShiftCode = required === "ShiftRight" ? "ShiftLeft" : "ShiftRight";
        if (!(active?.has(required) ?? false) || (active?.has(wrongShift) ?? false)) {
          return fail({ kind: "same-hand-shift", requiredShift: required });
        }
      }
    }
    const cursor = state.cursor + 1;
    return {
      target: state.target,
      cursor,
      errors: state.errors,
      keystrokes: state.keystrokes + 1,
      lastError: null,
      startedAt,
      finishedAt: cursor === state.target.length ? now : null,
      deadPending: false,
    };
  }
  return fail();
}

/** A `key === "Dead"` keydown with its physical `code` and Shift (ADR-T119-1). */
export function pressDeadKey(
  state: LessonState,
  code: string,
  shift: boolean,
  now: number,
): LessonState {
  if (isLessonDone(state)) return state;
  const startedAt = state.startedAt ?? now;
  const dead = deadCharFor(code, shift);
  const comp = composition("abnt2", state.target[state.cursor]!);
  if (comp !== null && !state.deadPending && dead === comp.dead.char) {
    return {
      ...state,
      keystrokes: state.keystrokes + 1,
      lastError: null,
      startedAt,
      deadPending: true,
    };
  }
  return {
    ...state,
    errors: state.errors + 1,
    keystrokes: state.keystrokes + 1,
    lastError: dead ?? "Dead",
    startedAt,
    deadPending: false,
  };
}

/** What the trace expects now: the accent, the composed letter or the char. */
export function expectedStep(state: LessonState): string {
  if (isLessonDone(state)) return "";
  const ch = state.target[state.cursor]!;
  const comp = composition("abnt2", ch);
  return comp !== null && !state.deadPending ? comp.dead.char : ch;
}

/** The char whose key is pressed now: the accent, the plain vowel or the char. */
export function stepKey(state: LessonState): string {
  if (isLessonDone(state)) return "";
  const ch = state.target[state.cursor]!;
  const comp = composition("abnt2", ch);
  if (comp === null) return ch;
  return state.deadPending ? comp.letter : comp.dead.char;
}

export function lessonAccuracy(state: LessonState): number {
  return state.keystrokes === 0 ? 1 : (state.keystrokes - state.errors) / state.keystrokes;
}

export function lessonElapsedMs(state: LessonState, now: number): number {
  if (state.startedAt === null) return 0;
  return Math.max(0, (state.finishedAt ?? now) - state.startedAt);
}

export function lessonWpm(state: LessonState, now: number): number {
  if (state.startedAt === null) return 0;
  const minutes = ((state.finishedAt ?? now) - state.startedAt) / 60000;
  return minutes > 0 ? state.cursor / 5 / minutes : 0;
}

export function isLessonDone(state: LessonState): boolean {
  return state.cursor === state.target.length;
}
