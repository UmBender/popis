// Own syntax tokenizer, pure TypeScript (ADR-T70-1). No DOM.

import {
  BASH_KEYWORDS,
  CPP_KEYWORDS,
  CPP_TYPES,
  PYTHON_KEYWORDS,
  PYTHON_TYPES,
} from "./words";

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
export function toHighlightLang(name: string): HighlightLang | null {
  switch (name.toLowerCase()) {
    case "cpp":
    case "c++":
      return "cpp";
    case "py":
    case "python":
      return "python";
    case "bash":
    case "sh":
    case "shell":
      return "bash";
    default:
      return null;
  }
}

const IDENT_START = /[A-Za-z_]/;
const DIGIT = /\d/;
const IDENT = /[A-Za-z_][A-Za-z0-9_]*/y;
const NUMBER: Record<HighlightLang, RegExp> = {
  cpp: /(?:0[xX][0-9a-fA-F']+|0[bB][01']+|\d[\d']*(?:\.\d+)?(?:[eE][+-]?\d+)?)[A-Za-z_]*/y,
  python:
    /(?:0[xX][0-9a-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|\d[\d_]*(?:\.\d+)?(?:[eE][+-]?\d+)?)[jJ]?/y,
  bash: /\d+/y,
};
const KEYWORDS: Record<HighlightLang, ReadonlySet<string>> = {
  cpp: CPP_KEYWORDS,
  python: PYTHON_KEYWORDS,
  bash: BASH_KEYWORDS,
};
const TYPES: Record<HighlightLang, ReadonlySet<string>> = {
  cpp: CPP_TYPES,
  python: PYTHON_TYPES,
  bash: new Set(),
};

/** The index of the next "\n" at or after `from`, or the text length. */
function lineEnd(text: string, from: number): number {
  const at = text.indexOf("\n", from);
  return at === -1 ? text.length : at;
}

/** The end of the string that opens at `start` (with quote `quote`):
 *  after the closing quote, or before "\n" / at the end if it never closes. */
function quotedEnd(text: string, start: number, quote: string, escapes: boolean): number {
  let at = start + 1;
  while (at < text.length) {
    const ch = text[at];
    if (ch === "\n") return at;
    if (escapes && ch === "\\") {
      if (text[at + 1] === "\n" || at + 1 >= text.length) return at + 1;
      at += 2;
    } else if (ch === quote) {
      return at + 1;
    } else {
      at += 1;
    }
  }
  return text.length;
}

/** Python string starting at the quote `start`: triple-quoted or single-line. */
function pythonStringEnd(text: string, start: number): number {
  const quote = text[start] ?? "";
  const triple = quote.repeat(3);
  if (!text.startsWith(triple, start)) return quotedEnd(text, start, quote, true);
  let at = start + 3;
  while (at < text.length) {
    if (text[at] === "\\") at += 2;
    else if (text.startsWith(triple, at)) return at + 3;
    else at += 1;
  }
  return text.length;
}

/** Whether only spaces/tabs sit between the start of the line and `at`. */
function startsLine(text: string, at: number): boolean {
  let back = at - 1;
  while (back >= 0 && (text[back] === " " || text[back] === "\t")) back -= 1;
  return back < 0 || text[back] === "\n";
}

type Span = { readonly end: number; readonly kind: TokenKind };

/** A comment, string or directive that starts at `at`, if any. */
function delimitedAt(lang: HighlightLang, text: string, at: number): Span | null {
  const ch = text[at] ?? "";
  if (lang === "cpp") {
    if (ch === "#" && startsLine(text, at)) return { end: lineEnd(text, at), kind: "preprocessor" };
    if (text.startsWith("//", at)) return { end: lineEnd(text, at), kind: "comment" };
    if (text.startsWith("/*", at)) {
      const close = text.indexOf("*/", at + 2);
      return { end: close === -1 ? text.length : close + 2, kind: "comment" };
    }
    if (ch === '"' || ch === "'") return { end: quotedEnd(text, at, ch, true), kind: "string" };
  } else if (lang === "python") {
    if (ch === "#") return { end: lineEnd(text, at), kind: "comment" };
    if (ch === '"' || ch === "'") return { end: pythonStringEnd(text, at), kind: "string" };
  } else {
    const before = text[at - 1];
    if (ch === "#" && (at === 0 || before === " " || before === "\t" || before === "\n")) {
      return { end: lineEnd(text, at), kind: "comment" };
    }
    if (ch === "'" || ch === '"') {
      return { end: quotedEnd(text, at, ch, ch === '"'), kind: "string" };
    }
  }
  return null;
}

/** A word (identifier, keyword, type, call or prefixed Python string) at `at`. */
function wordAt(lang: HighlightLang, text: string, at: number): Span {
  IDENT.lastIndex = at;
  const word = IDENT.exec(text)?.[0] ?? (text[at] ?? "");
  const after = at + word.length;
  if (
    lang === "python" &&
    word.length <= 2 &&
    /^[rRbBuUfF]+$/.test(word) &&
    (text[after] === '"' || text[after] === "'")
  ) {
    return { end: pythonStringEnd(text, after), kind: "string" };
  }
  if (KEYWORDS[lang].has(word)) return { end: after, kind: "keyword" };
  if (TYPES[lang].has(word)) return { end: after, kind: "type" };
  let next = after;
  while (text[next] === " " || text[next] === "\t") next += 1;
  return { end: after, kind: text[next] === "(" ? "function" : "plain" };
}

function numberEnd(lang: HighlightLang, text: string, at: number): number {
  const pattern = NUMBER[lang];
  pattern.lastIndex = at;
  return at + (pattern.exec(text)?.[0].length ?? 1);
}

/** Maximal tokens: they concatenate to `text`; none is empty; neighbours
 *  differ in kind. `lang === null` → one plain token (or [] if text === ""). */
export function tokenize(lang: HighlightLang | null, text: string): Token[] {
  const tokens: Token[] = [];
  const push = (kind: TokenKind, piece: string): void => {
    if (piece === "") return;
    const last = tokens[tokens.length - 1];
    if (last !== undefined && last.kind === kind) {
      tokens[tokens.length - 1] = { kind, text: last.text + piece };
    } else {
      tokens.push({ kind, text: piece });
    }
  };
  if (lang === null) {
    push("plain", text);
    return tokens;
  }
  let at = 0;
  while (at < text.length) {
    const ch = text[at] ?? "";
    let span = delimitedAt(lang, text, at);
    if (span === null && DIGIT.test(ch)) span = { end: numberEnd(lang, text, at), kind: "number" };
    if (span === null && IDENT_START.test(ch)) span = wordAt(lang, text, at);
    span ??= { end: at + 1, kind: "plain" };
    push(span.kind, text.slice(at, span.end));
    at = span.end;
  }
  return tokens;
}

/** tokenize(lang, lines.join("\n")) cut at the newlines: one Token[] per line,
 *  without the "\n", maximal inside the line; an empty line → []. */
export function tokenizeLines(lang: HighlightLang | null, lines: readonly string[]): Token[][] {
  if (lines.length === 0) return [];
  const result: Token[][] = [[]];
  for (const token of tokenize(lang, lines.join("\n"))) {
    token.text.split("\n").forEach((piece, index) => {
      if (index > 0) result.push([]);
      if (piece === "") return;
      const line = result[result.length - 1] ?? [];
      const last = line[line.length - 1];
      if (last !== undefined && last.kind === token.kind) {
        line[line.length - 1] = { kind: token.kind, text: last.text + piece };
      } else {
        line.push({ kind: token.kind, text: piece });
      }
    });
  }
  return result;
}

function expand(tokens: readonly Token[]): TokenKind[] {
  return tokens.flatMap((token) => Array.from({ length: token.text.length }, () => token.kind));
}

/** The kind of each UTF-16 unit of `text` (length === text.length). */
export function charKinds(lang: HighlightLang | null, text: string): TokenKind[] {
  return expand(tokenize(lang, text));
}

/** charKinds per line, with the state of tokenizeLines. */
export function charKindsByLine(
  lang: HighlightLang | null,
  lines: readonly string[],
): TokenKind[][] {
  return tokenizeLines(lang, lines).map(expand);
}
