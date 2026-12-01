export type TokenKind = "ident" | "number" | "char" | "string" | "punct";

export type Token = {
  readonly kind: TokenKind;
  /** Source spelling; for `char` and `string` literals, the decoded text. */
  readonly text: string;
  readonly line: number;
};

export function tokenize(_source: string): Token[] {
  throw new Error("todo");
}
