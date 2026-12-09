// Catalog of the Sessão drill (T53 AC-3): buggy programs with a question to answer.
export const SESSION_BUGS = [
  "off-by-one",
  "int-overflow",
  "no-reset",
  "out-of-bounds",
  "no-base-case",
  "int-division",
] as const;

export type SessionBug = (typeof SESSION_BUGS)[number];

export type SessionItem = {
  readonly id: string;
  readonly bug: SessionBug;
  /** Short description in Portuguese. */
  readonly title: string;
  /** Line N of the program is `lines[N - 1]`. */
  readonly lines: readonly string[];
  /** Text given to the program on stdin. */
  readonly input: string;
  /** Question in Portuguese. */
  readonly question: string;
  /** Expected answer; appears in the transcript of `script`. */
  readonly answer: string;
  /** Reference gdb command lines that reveal the answer. */
  readonly script: readonly string[];
};

export type SessionScore = {
  readonly correct: boolean;
  readonly commands: number;
  readonly reference: number;
  readonly ms: number;
};

export const SESSION_ITEMS: readonly SessionItem[] = [];

export function sessionSource(item: SessionItem): string {
  void item;
  throw new Error("todo");
}

export function sessionItemForSeed(seed: number): SessionItem {
  void seed;
  throw new Error("todo");
}

export function checkSessionAnswer(item: SessionItem, typed: string): boolean {
  void item;
  void typed;
  throw new Error("todo");
}

export function sessionKc(bug: SessionBug): string {
  void bug;
  throw new Error("todo");
}

export function scoreSession(
  item: SessionItem,
  result: { readonly correct: boolean; readonly commands: number; readonly ms: number },
): SessionScore {
  void item;
  void result;
  throw new Error("todo");
}
