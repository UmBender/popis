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

export const LAYOUTS: Readonly<Record<KeyboardLayout, LayoutSpec>> = {
  abnt2: { name: "ABNT2", homeKeys: "fj", rows: [] },
  us: { name: "US", homeKeys: "fj", rows: [] },
};

export function keyStroke(layout: KeyboardLayout, ch: string): KeyStroke | null {
  void layout;
  void ch;
  throw new Error("todo");
}

export function fingerFor(layout: KeyboardLayout, ch: string): Finger | null {
  void layout;
  void ch;
  throw new Error("todo");
}
