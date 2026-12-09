/** Keyboard layouts the typing path supports (ADR-T116-1). */
export type KeyboardLayout = "abnt2" | "us";

export const KEYBOARD_LAYOUTS: readonly KeyboardLayout[] = ["abnt2", "us"];

export const DEFAULT_KEYBOARD_LAYOUT: KeyboardLayout = "abnt2";

export type Finger =
  | "left-pinky"
  | "left-ring"
  | "left-middle"
  | "left-index"
  | "right-index"
  | "right-middle"
  | "right-ring"
  | "right-pinky"
  | "thumb";

/** One keyboard row: unshifted chars, shifted chars and one finger per key. */
export type KeyRow = {
  readonly base: string;
  readonly shifted: string;
  readonly fingers: readonly Finger[];
};

export type LayoutSpec = {
  readonly name: string;
  readonly homeKeys: string;
  readonly rows: readonly KeyRow[];
};

/** The key that types a char: `key` is the unshifted char of that key. */
export type KeyStroke = { readonly key: string; readonly shift: boolean; readonly finger: Finger };

type FingerCode = "Emi" | "Ean" | "Eme" | "Ein" | "Din" | "Dme" | "Dan" | "Dmi";

const FINGER_BY_CODE: Readonly<Record<FingerCode, Finger>> = {
  Emi: "left-pinky",
  Ean: "left-ring",
  Eme: "left-middle",
  Ein: "left-index",
  Din: "right-index",
  Dme: "right-middle",
  Dan: "right-ring",
  Dmi: "right-pinky",
};

/** Builds a row from its chars and a space-separated list of finger codes. */
function row(base: string, shifted: string, fingerCodes: string): KeyRow {
  const codes = fingerCodes.split(" ") as FingerCode[];
  return { base, shifted, fingers: codes.map((code) => FINGER_BY_CODE[code]) };
}

const NUMBERS = "Emi Emi Ean Eme Ein Ein Din Din Dme Dan Dmi Dmi Dmi";
const TOP = "Emi Ean Eme Ein Ein Din Din Dme Dan Dmi Dmi Dmi";
const HOME = "Emi Ean Eme Ein Ein Din Din Dme Dan Dmi Dmi Dmi";
const BOTTOM = "Emi Ean Eme Ein Ein Din Din Dme Dan Dmi";

export const LAYOUTS: Readonly<Record<KeyboardLayout, LayoutSpec>> = {
  abnt2: {
    name: "ABNT2",
    homeKeys: "fj",
    rows: [
      row("'1234567890-=", '"!@#$%¨&*()_+', NUMBERS),
      row("qwertyuiop´[", "QWERTYUIOP`{", TOP),
      row("asdfghjklç~]", "ASDFGHJKLÇ^}", HOME),
      row("\\zxcvbnm,.;/", "|ZXCVBNM<>:?", `Emi ${BOTTOM} Dmi`),
    ],
  },
  us: {
    name: "US",
    homeKeys: "fj",
    rows: [
      row("`1234567890-=", "~!@#$%^&*()_+", NUMBERS),
      row("qwertyuiop[]\\", "QWERTYUIOP{}|", `${TOP} Dmi`),
      row("asdfghjkl;'", 'ASDFGHJKL:"', HOME.split(" ").slice(0, 11).join(" ")),
      row("zxcvbnm,./", "ZXCVBNM<>?", BOTTOM),
    ],
  },
};

export function keyStroke(layout: KeyboardLayout, ch: string): KeyStroke | null {
  if (ch === " ") return { key: " ", shift: false, finger: "thumb" };
  for (const { base, shifted, fingers } of LAYOUTS[layout].rows) {
    const baseChars = [...base];
    const at = baseChars.indexOf(ch);
    if (at >= 0) return { key: ch, shift: false, finger: fingers[at]! };
    const shiftedAt = [...shifted].indexOf(ch);
    if (shiftedAt >= 0)
      return { key: baseChars[shiftedAt]!, shift: true, finger: fingers[shiftedAt]! };
  }
  return null;
}

export function fingerFor(layout: KeyboardLayout, ch: string): Finger | null {
  return keyStroke(layout, ch)?.finger ?? null;
}
