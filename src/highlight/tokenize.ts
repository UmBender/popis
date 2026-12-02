// Own syntax tokenizer, pure TypeScript (ADR-T70-1). No DOM.

export type HighlightLang = "cpp" | "python" | "bash";
export type TokenKind =
  | "plain"
  | "keyword"
  | "type"
  | "function"
  | "string"
  | "number"
  | "comment"
  | "preprocessor";
export type Token = { readonly kind: TokenKind; readonly text: string };

/** "cpp" | "c++" → cpp; "py" | "python" → python; "bash" | "sh" | "shell" → bash
 *  (case-insensitive); any other name → null. */
export function toHighlightLang(_name: string): HighlightLang | null {
  throw new Error("todo");
}

/** Maximal tokens: they concatenate to `text`; none is empty; neighbours
 *  differ in kind. `lang === null` → one plain token (or [] if text === ""). */
export function tokenize(_lang: HighlightLang | null, _text: string): Token[] {
  throw new Error("todo");
}

/** tokenize(lang, lines.join("\n")) cut at the newlines: one Token[] per line,
 *  without the "\n", maximal inside the line; an empty line → []. */
export function tokenizeLines(
  _lang: HighlightLang | null,
  _lines: readonly string[],
): Token[][] {
  throw new Error("todo");
}

/** The kind of each UTF-16 unit of `text` (length === text.length). */
export function charKinds(_lang: HighlightLang | null, _text: string): TokenKind[] {
  throw new Error("todo");
}

/** charKinds per line, with the state of tokenizeLines. */
export function charKindsByLine(
  _lang: HighlightLang | null,
  _lines: readonly string[],
): TokenKind[][] {
  throw new Error("todo");
}
