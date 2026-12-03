import type { DqPart, Word } from "./ast";

/** Keywords outside the subset (ADR-T39-1, ADR-T54-1). */
export const UNSUPPORTED_KEYWORDS = new Set(["select"]);
/** Builtins outside the subset when they start a command (ADR-T54-1). */
export const UNSUPPORTED_COMMANDS = new Set(["select", "trap", "getopts", "eval"]);
/** Words that close a block; after `;` or a newline they end the current list. */
export const CLOSERS = new Set(["then", "do", "done", "fi", "elif", "else", "esac", "}"]);
export const RESERVED_WORDS = new Set([
  "for",
  "while",
  "do",
  "done",
  "in",
  "case",
  "esac",
  "if",
  "then",
  "else",
  "elif",
  "fi",
  "until",
  "select",
  "[[",
  "]]",
  "{",
  "}",
  "trap",
  "getopts",
  "eval",
]);
/** Words bash rejects as a function name, `if() { a; }` (T67, bash 5.3.9). */
export const RESERVED_FUNC_NAMES: ReadonlySet<string> = new Set([
  "if",
  "do",
  "for",
  "in",
  "select",
  "[[",
  "]]",
  "while",
  "done",
  "case",
  "esac",
  "then",
  "else",
  "elif",
  "fi",
  "until",
  "{",
  "}",
  "!",
  "function",
  "time",
  "coproc",
]);

export const IDENT_RE = /^[A-Za-z_][A-Za-z0-9_]*$/;
export const SAFE_UNQUOTED_RE = /^[A-Za-z0-9_./+:=,@~!*-]+$/;
export const SPECIAL_VARS = new Set(["#", "@", "?"]);

export const TEST_UNARY_OPS: ReadonlySet<string> = new Set([
  "-f",
  "-d",
  "-e",
  "-s",
  "-x",
  "-z",
  "-n",
]);
export const TEST_BINARY_WORD_OPS: ReadonlySet<string> = new Set([
  "==",
  "=",
  "!=",
  "-eq",
  "-ne",
  "-lt",
  "-le",
  "-gt",
  "-ge",
]);
/** Plain words that `[[ ]]` reads as operators, so operands with this text must be quoted. */
export const TEST_TOKENS: ReadonlySet<string> = new Set([
  ...TEST_UNARY_OPS,
  ...TEST_BINARY_WORD_OPS,
  "!",
  "(",
  ")",
  "&&",
  "||",
  "<",
  ">",
  "]]",
]);

export class ParseFailure extends Error {
  constructor(message: string) {
    super(message);
  }
}

export type WordToken = {
  readonly word: Word;
  readonly quoted: boolean;
  readonly plainText: string | null;
};

export function pushText<T extends { readonly type: string }>(
  parts: (T | DqPart)[],
  value: string,
): void {
  if (value.length === 0) return;
  const last = parts[parts.length - 1];
  if (last !== undefined && last.type === "text") {
    parts[parts.length - 1] = {
      type: "text",
      value: (last as { readonly value: string }).value + value,
    };
  } else {
    parts.push({ type: "text", value });
  }
}

export function isSpace(ch: string | undefined): boolean {
  return ch === " " || ch === "\t" || ch === "\r";
}

export function isWordStop(src: string, pos: number): boolean {
  const ch = src[pos];
  if (ch === undefined || isSpace(ch) || ch === "\n") return true;
  if (ch === "|" || ch === "&" || ch === ";" || ch === ">" || ch === ")") return true;
  if (ch === "<") return src[pos + 1] !== "(";
  if (ch === "(") return true;
  return false;
}

export function isSpecialName(name: string): boolean {
  return /^\d+$/.test(name) || SPECIAL_VARS.has(name);
}
