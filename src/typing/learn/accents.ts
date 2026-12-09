import type { KeyboardLayout } from "./layouts";

/** Accented vowels of the ABNT2 accents unit (ADR-T119-1). */
export const ACCENTED_CHARS = "áéíóúàãõâêô";

export type DeadChar = "´" | "`" | "~" | "^";

/** A dead key of the ABNT2 map: the accent, its physical `code` and Shift. */
export type DeadKey = {
  readonly char: DeadChar;
  readonly code: "BracketLeft" | "Quote";
  readonly shift: boolean;
};

/** An accented char as two steps: the dead key, then the plain letter. */
export type Composition = { readonly dead: DeadKey; readonly letter: string };

export function composition(_layout: KeyboardLayout, _ch: string): Composition | null {
  throw new Error("todo");
}

export function deadCharFor(_code: string, _shift: boolean): DeadChar | null {
  throw new Error("todo");
}

/** `"´ depois a"` for `á`; null without an ABNT2 composition. */
export function compositionHint(_ch: string): string | null {
  throw new Error("todo");
}
