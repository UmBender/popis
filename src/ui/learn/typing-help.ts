import type { UnitId } from "../../typing/learn/curriculum";
import type { Finger } from "../../typing/learn/layouts";
import type { LessonState, ShiftCode } from "../../typing/learn/lesson-engine";

const FINGER_LABELS: Readonly<Record<Finger, string>> = {
  "left-pinky": "E mínimo",
  "left-ring": "E anelar",
  "left-middle": "E médio",
  "left-index": "E indicador",
  "right-index": "D indicador",
  "right-middle": "D médio",
  "right-ring": "D anelar",
  "right-pinky": "D mínimo",
  thumb: "polegar",
};

/** Text label of a finger (E/D + finger name); no colour per finger (T117). */
export function fingerLabel(finger: Finger): string {
  return FINGER_LABELS[finger];
}

const FADED_UNITS: readonly UnitId[] = ["cp-1", "cp-2", "final"];

/** Fading: the speed units (cp-1, cp-2, final) hide the keyboard and finger. */
export function showsKeyboardHelp(unit: UnitId): boolean {
  return !FADED_UNITS.includes(unit);
}

export function keyCaption(ch: string): string {
  return ch === " " ? "espaço" : ch;
}

export function shiftLabel(shift: ShiftCode): string {
  void shift;
  throw new Error("todo");
}

export function lessonHint(state: LessonState, showExpected: boolean): string | null {
  void state;
  void showExpected;
  throw new Error("todo");
}
