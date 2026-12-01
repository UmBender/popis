import { CompileError } from "./errors";

export type TokenKind = "ident" | "number" | "char" | "string" | "punct";

export type Token = {
  readonly kind: TokenKind;
  /** Source spelling; for `char` and `string` literals, the decoded text. */
  readonly text: string;
  readonly line: number;
};

const SPACE = /\s+/y;
const IDENT = /[A-Za-z_]\w*/y;
const NUMBER = /\d[\w.]*/y;
const DECIMAL = /^(?:0|[1-9]\d*)$/;
// Longer operators first, so that `<<=` is never read as `<<` and `=`.
const PUNCT =
  /<<=|>>=|->|\+\+|--|<<|>>|<=|>=|==|!=|&&|\|\||\+=|-=|\*=|\/=|%=|[-+*/%<>=!&.,;()[\]{}]/y;
const CHAR_LITERAL = /'((?:[^'\\]|\\.))'/y;
const STRING_LITERAL = /"((?:[^"\\]|\\.)*)"/y;

const ESCAPES: Readonly<Record<string, string>> = {
  "0": "\0",
  n: "\n",
  t: "\t",
  "\\": "\\",
  "'": "'",
  '"': '"',
};

function decode(body: string, line: number): string {
  return body.replace(/\\(.)/g, (_all, escape: string) => {
    const decoded = ESCAPES[escape];
    if (decoded === undefined) throw new CompileError(line, `unsupported escape \\${escape}`);
    return decoded;
  });
}

function tokenizeLine(text: string, line: number, out: Token[]): void {
  let pos = 0;
  const match = (pattern: RegExp): RegExpExecArray | null => {
    pattern.lastIndex = pos;
    const found = pattern.exec(text);
    if (found !== null) pos = pattern.lastIndex;
    return found;
  };
  const push = (kind: TokenKind, value: string): void => {
    out.push({ kind, text: value, line });
  };

  while (pos < text.length) {
    if (match(SPACE) !== null) continue;
    if (text.startsWith("//", pos) || text.startsWith("/*", pos)) {
      throw new CompileError(line, "comments are not supported");
    }
    let found = match(IDENT);
    if (found !== null) {
      push("ident", found[0]);
      continue;
    }
    found = match(NUMBER);
    if (found !== null) {
      if (!DECIMAL.test(found[0])) {
        throw new CompileError(line, `unsupported number "${found[0]}"`);
      }
      push("number", found[0]);
      continue;
    }
    found = match(CHAR_LITERAL);
    if (found !== null) {
      push("char", decode(found[1]!, line));
      continue;
    }
    found = match(STRING_LITERAL);
    if (found !== null) {
      push("string", decode(found[1]!, line));
      continue;
    }
    found = match(PUNCT);
    if (found === null) {
      throw new CompileError(line, `unsupported character "${text.charAt(pos)}"`);
    }
    push("punct", found[0]);
  }
}

export function tokenize(source: string): Token[] {
  const tokens: Token[] = [];
  source.split("\n").forEach((text, i) => {
    tokenizeLine(text, i + 1, tokens);
  });
  return tokens;
}
