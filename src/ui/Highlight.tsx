import { useMemo, type ReactNode } from "react";
import { tokenize, type HighlightLang, type Token, type TokenKind } from "../highlight/tokenize";

/** "" for plain; `syn-${kind}` for the other kinds. */
export function synClass(kind: TokenKind): string {
  return kind === "plain" ? "" : `syn-${kind}`;
}

/** Plain tokens become bare text; the others <span className={synClass(kind)}>. */
export function Tokens({ tokens }: { readonly tokens: readonly Token[] }): ReactNode {
  return tokens.map((token, index) =>
    token.kind === "plain" ? (
      token.text
    ) : (
      <span key={index} className={synClass(token.kind)}>
        {token.text}
      </span>
    ),
  );
}

/** <Tokens tokens={tokenize(lang, text)} />, memoised. */
export function Highlighted({
  lang,
  text,
}: {
  readonly lang: HighlightLang | null;
  readonly text: string;
}): ReactNode {
  const tokens = useMemo(() => tokenize(lang, text), [lang, text]);
  return <Tokens tokens={tokens} />;
}
