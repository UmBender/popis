import type { UnitId } from "../../typing/learn/curriculum";
import type { Finger } from "../../typing/learn/layouts";

/** Text label of a finger (E/D + finger name); no colour per finger (T117). */
export function fingerLabel(_finger: Finger): string {
  throw new Error("todo");
}

/** Fading: the speed units (cp-1, cp-2, final) hide the keyboard and finger. */
export function showsKeyboardHelp(_unit: UnitId): boolean {
  throw new Error("todo");
}

export function keyCaption(_ch: string): string {
  throw new Error("todo");
}
