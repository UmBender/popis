import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
  charKinds,
  charKindsByLine,
  tokenize,
  tokenizeLines,
  type HighlightLang,
  type Token,
  type TokenKind,
} from "./tokenize";

// T70 AC-5: the tokens always rebuild the text, and the per-line view is the
// whole-text view cut at the newlines (ADR-T70-1).

const KINDS: ReadonlySet<TokenKind> = new Set<TokenKind>([
  "plain",
  "keyword",
  "type",
  "function",
  "string",
  "number",
  "comment",
  "preprocessor",
]);

/** Pieces that hit every rule of the three languages, glued at random. */
const FRAGMENTS = [
  "int",
  "if",
  "def",
  "for",
  "do",
  "done",
  "x",
  "f",
  "rb",
  "n1",
  "_",
  "1",
  "0x1F",
  "1.5e-3",
  "2LL",
  "'",
  '"',
  "'''",
  '"""',
  "\\",
  "/*",
  "*/",
  "//",
  "#",
  "$#",
  "(",
  ")",
  " ",
  "\t",
  "\n",
  "{",
  ";",
  "é",
  "😀",
];

const text = fc.oneof(
  fc.array(fc.constantFrom(...FRAGMENTS), { maxLength: 40 }).map((parts) => parts.join("")),
  fc.string({ maxLength: 40 }),
);
const lang = fc.constantFrom<HighlightLang | null>("cpp", "python", "bash", null);

function expand(tokens: readonly Token[]): TokenKind[] {
  return tokens.flatMap((tok) => Array.from({ length: tok.text.length }, () => tok.kind));
}

function wellFormed(tokens: readonly Token[]): boolean {
  return tokens.every(
    (tok, i) =>
      tok.text !== "" && KINDS.has(tok.kind) && (i === 0 || tokens[i - 1]?.kind !== tok.kind),
  );
}

describe("tokenize properties", () => {
  it("tokens concatenate to the exact text in every language", () => {
    fc.assert(
      fc.property(lang, text, (l, s) => {
        expect(
          tokenize(l, s)
            .map((tok) => tok.text)
            .join(""),
        ).toBe(s);
      }),
    );
  });

  it("tokens are never empty and neighbours never share a kind", () => {
    fc.assert(
      fc.property(lang, text, (l, s) => {
        expect(wellFormed(tokenize(l, s))).toBe(true);
      }),
    );
  });

  it("tokenizeLines equals tokenize of the joined lines cut at the newlines", () => {
    fc.assert(
      fc.property(lang, text, (l, s) => {
        const lines = s.split("\n");
        const perLine = tokenizeLines(l, lines);
        expect(perLine).toHaveLength(lines.length);
        perLine.forEach((tokens, i) => {
          expect(tokens.map((tok) => tok.text).join("")).toBe(lines[i]);
          expect(wellFormed(tokens)).toBe(true);
        });
        const whole = expand(tokenize(l, s)).filter((_, i) => s[i] !== "\n");
        expect(perLine.flatMap(expand)).toEqual(whole);
      }),
    );
  });

  it("charKinds and charKindsByLine expand the tokens", () => {
    fc.assert(
      fc.property(lang, text, (l, s) => {
        const lines = s.split("\n");
        expect(charKinds(l, s)).toEqual(expand(tokenize(l, s)));
        expect(charKinds(l, s)).toHaveLength(s.length);
        expect(charKindsByLine(l, lines)).toEqual(tokenizeLines(l, lines).map(expand));
      }),
    );
  });

  it("tokenize without a language marks every character plain", () => {
    fc.assert(
      fc.property(text, (s) => {
        expect(charKinds(null, s).every((kind) => kind === "plain")).toBe(true);
        expect(tokenize(null, s)).toHaveLength(s === "" ? 0 : 1);
      }),
    );
  });
});
