// C++ tokens as the copy guard compares them (ADR-T145-1).
import { stripComments } from "../../typing/mine/normalize";
import { normalizeTokenTexts, tokenize } from "../../typing/mine/tokenize";

export type LocatedTokens = {
  /** The code without comments, which the offsets point into. */
  readonly source: string;
  readonly tokens: readonly {
    readonly text: string;
    readonly start: number;
    readonly end: number;
  }[];
};

/** The normalized tokens of `code`, each with its place in the source. */
export function locatedTokens(code: string): LocatedTokens {
  const source = stripComments(code, "cpp");
  const raw = tokenize(code, "cpp");
  const texts = normalizeTokenTexts(raw);
  let end = 0;
  const tokens = raw.map((token, i) => {
    const start = source.indexOf(token.text, end);
    end = start + token.text.length;
    return { text: texts[i] ?? token.text, start, end };
  });
  return { source, tokens };
}

/** The tokens of `code` without comments, identifiers as `$0`, `$1`, … (ADR-T34-1). */
export function normalizedTokens(code: string): readonly string[] {
  return normalizeTokenTexts(tokenize(code, "cpp"));
}
