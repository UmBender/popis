import type { ReactNode } from "react";
import type { HighlightLang, Token, TokenKind } from "../highlight/tokenize";

/** "" for plain; `syn-${kind}` for the other kinds. */
export function synClass(_kind: TokenKind): string {
  throw new Error("todo");
}

/** Plain tokens become bare text; the others <span className={synClass(kind)}>. */
export function Tokens(_props: { readonly tokens: readonly Token[] }): ReactNode {
  throw new Error("todo");
}

/** <Tokens tokens={tokenize(lang, text)} />, memoised. */
export function Highlighted(_props: {
  readonly lang: HighlightLang | null;
  readonly text: string;
}): ReactNode {
  throw new Error("todo");
}
