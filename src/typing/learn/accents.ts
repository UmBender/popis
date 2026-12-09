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

const DECOMPOSED: Readonly<Record<string, Composition>> = Object.fromEntries(
  (
    [
      ["á", "´", "BracketLeft", false, "a"],
      ["é", "´", "BracketLeft", false, "e"],
      ["í", "´", "BracketLeft", false, "i"],
      ["ó", "´", "BracketLeft", false, "o"],
      ["ú", "´", "BracketLeft", false, "u"],
      ["à", "`", "BracketLeft", true, "a"],
      ["ã", "~", "Quote", false, "a"],
      ["õ", "~", "Quote", false, "o"],
      ["â", "^", "Quote", true, "a"],
      ["ê", "^", "Quote", true, "e"],
      ["ô", "^", "Quote", true, "o"],
    ] as const
  ).map(([ch, char, code, shift, letter]) => [ch, { dead: { char, code, shift }, letter }]),
);

export function composition(layout: KeyboardLayout, ch: string): Composition | null {
  if (layout !== "abnt2") return null;
  return DECOMPOSED[ch] ?? null;
}

export function deadCharFor(code: string, shift: boolean): DeadChar | null {
  if (code === "BracketLeft") return shift ? "`" : "´";
  if (code === "Quote") return shift ? "^" : "~";
  return null;
}

/** `"´ depois a"` for `á`; null without an ABNT2 composition. */
export function compositionHint(ch: string): string | null {
  const c = composition("abnt2", ch);
  return c === null ? null : `${c.dead.char} depois ${c.letter}`;
}
