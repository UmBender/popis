import { parseArith } from "./arith";
import type { DqPart, RedirOp, Redirection, ShellNode, VarPart, WordPart } from "./ast";
import {
  ParseFailure,
  RESERVED_FUNC_NAMES,
  SPECIAL_VARS,
  isSpace,
  isWordStop,
  pushText,
  type WordToken,
} from "./lexicon";

// ---------------------------------------------------------------------------
// Shell scanner: characters, words and expansions (the grammar is in parser.ts)
// ---------------------------------------------------------------------------

export abstract class Scanner {
  readonly src: string;
  pos = 0;

  constructor(src: string) {
    this.src = src;
  }

  abstract parseList(stopWords: ReadonlySet<string>, stopParen: boolean): ShellNode;

  abstract readBacktick(): ShellNode;

  atWordStart(pos: number): boolean {
    const prev = this.src[pos - 1];
    return prev === undefined || isSpace(prev) || "\n;&|()".includes(prev);
  }

  /** Skips spaces, tabs and a `#` comment up to (not including) the newline. */
  skipSpaces(): void {
    while (true) {
      while (isSpace(this.src[this.pos])) this.pos += 1;
      if (this.src[this.pos] === "#" && this.atWordStart(this.pos)) {
        while (this.pos < this.src.length && this.src[this.pos] !== "\n") this.pos += 1;
      } else {
        return;
      }
    }
  }

  /** Skips spaces, comments and newlines (where bash allows a line break). */
  skipBlank(): void {
    while (true) {
      this.skipSpaces();
      if (this.src[this.pos] === "\n") this.pos += 1;
      else return;
    }
  }

  peekChar(): string | undefined {
    return this.src[this.pos];
  }

  startsWith(s: string): boolean {
    return this.src.startsWith(s, this.pos);
  }

  peekUnquotedWord(): string | null {
    const saved = this.pos;
    this.skipSpaces();
    const start = this.pos;
    while (this.pos < this.src.length && !isWordStop(this.src, this.pos)) {
      const ch = this.src[this.pos]!;
      if (ch === "'" || ch === '"' || ch === "\\" || ch === "$" || ch === "`") {
        this.pos = saved;
        return null;
      }
      this.pos += 1;
    }
    const text = this.src.slice(start, this.pos);
    this.pos = saved;
    return text.length > 0 ? text : null;
  }

  expectKeyword(kw: string, message: string): void {
    this.skipSpaces();
    if (this.peekUnquotedWord() !== kw) throw new ParseFailure(message);
    this.skipSpaces();
    this.pos += kw.length;
  }

  /** Throws when the next word is a reserved word used as a function name (`do() {`). */
  rejectReservedFuncName(): void {
    const kw = this.peekUnquotedWord();
    if (kw === null || !RESERVED_FUNC_NAMES.has(kw)) return;
    const saved = this.pos;
    this.skipSpaces();
    let after = this.pos + kw.length;
    while (isSpace(this.src[after])) after += 1;
    this.pos = saved;
    if (this.src.startsWith("()", after)) {
      throw new ParseFailure(`${kw} é palavra reservada e não pode ser nome de função`);
    }
  }

  /** Reads `(( … ))` at the current position and returns the text between the parentheses. */
  readArithInner(): string {
    this.pos += 2; // consume ((
    const start = this.pos;
    let depth = 0;
    while (this.pos < this.src.length) {
      const ch = this.src[this.pos]!;
      if (ch === "(") {
        depth += 1;
      } else if (ch === ")") {
        if (depth === 0) {
          if (this.src[this.pos + 1] !== ")") break;
          const inner = this.src.slice(start, this.pos);
          this.pos += 2;
          return inner;
        }
        depth -= 1;
      }
      this.pos += 1;
    }
    throw new ParseFailure("faltou )) para fechar a conta");
  }

  tryReadRedir(): Redirection | null {
    if (this.startsWith("2>&1")) {
      const next = this.src[this.pos + 4];
      if (next === undefined || isWordStop(this.src, this.pos + 4)) {
        this.pos += 4;
        return { op: "2>&1" };
      }
    }
    let op: Exclude<RedirOp, "2>&1"> | null = null;
    if (this.startsWith("2>")) {
      op = "2>";
      this.pos += 2;
    } else if (this.startsWith("&>")) {
      op = "&>";
      this.pos += 2;
    } else if (this.startsWith(">>")) {
      op = ">>";
      this.pos += 2;
    } else if (this.peekChar() === ">") {
      op = ">";
      this.pos += 1;
    } else if (this.peekChar() === "<" && !this.startsWith("<(")) {
      op = "<";
      this.pos += 1;
    }
    if (op === null) return null;

    this.skipSpaces();
    if (this.pos >= this.src.length || isWordStop(this.src, this.pos)) {
      throw new ParseFailure(`faltou o arquivo de destino após ${op}`);
    }
    const target = this.readWord().word;
    return { op, target };
  }

  /** Reads `$(…)` (after `$(`) or a backtick body into a command substitution node. */
  readCmdSub(): ShellNode {
    this.pos += 2;
    const node = this.parseList(new Set(), true);
    this.skipBlank();
    if (this.peekChar() !== ")") {
      throw new ParseFailure("substituição de comando $(...) sem fechar )");
    }
    this.pos += 1;
    return node;
  }

  readWord(): WordToken {
    const parts: WordPart[] = [];
    let quoted = false;

    while (this.pos < this.src.length && !isWordStop(this.src, this.pos)) {
      const ch = this.src[this.pos]!;
      if (ch === "'") {
        quoted = true;
        this.pos += 1;
        const start = this.pos;
        while (this.pos < this.src.length && this.src[this.pos] !== "'") {
          this.pos += 1;
        }
        if (this.pos >= this.src.length) {
          throw new ParseFailure("aspas simples sem fechar");
        }
        pushText(parts, this.src.slice(start, this.pos));
        this.pos += 1;
      } else if (ch === '"') {
        quoted = true;
        this.readDoubleQuoted(parts);
      } else if (ch === "\\") {
        quoted = true;
        this.pos += 1;
        if (this.pos >= this.src.length) {
          throw new ParseFailure("barra invertida no fim da linha");
        }
        pushText(parts, this.src[this.pos]!);
        this.pos += 1;
      } else if (ch === "`") {
        parts.push({ type: "cmdsub", node: this.readBacktick() });
      } else if (this.startsWith("$((")) {
        this.pos += 1;
        parts.push({ type: "arith", expr: parseArith(this.readArithInner()) });
      } else if (this.startsWith("$(")) {
        parts.push({ type: "cmdsub", node: this.readCmdSub() });
      } else if (this.startsWith("<(")) {
        this.pos += 2;
        const node = this.parseList(new Set(), true);
        this.skipSpaces();
        if (this.peekChar() !== ")") {
          throw new ParseFailure("substituição de processo <(...) sem fechar )");
        }
        this.pos += 1;
        parts.push({ type: "procsub", dir: "<", node });
      } else if (ch === "$") {
        const part = this.readDollar();
        if (part.type === "text") pushText(parts, part.value);
        else parts.push(part);
      } else {
        pushText(parts, ch);
        this.pos += 1;
      }
    }

    if (parts.length === 0) {
      parts.push({ type: "text", value: "" });
    }
    const plainText = parts.length === 1 && parts[0]?.type === "text" ? parts[0].value : null;
    return { word: { parts }, quoted, plainText };
  }

  readDoubleQuoted(parts: WordPart[]): void {
    this.pos += 1; // consume opening "
    const inner: DqPart[] = [];
    while (this.pos < this.src.length) {
      const ch = this.src[this.pos]!;
      if (ch === '"') {
        this.pos += 1;
        if (inner.every((p) => p.type === "text")) {
          pushText(parts, inner.map((p) => (p as { readonly value: string }).value).join(""));
        } else {
          parts.push({ type: "dq", parts: inner });
        }
        return;
      }
      if (ch === "\\") {
        const next = this.src[this.pos + 1];
        if (next === undefined) throw new ParseFailure("aspas duplas sem fechar");
        if (next === '"' || next === "\\" || next === "$" || next === "`") {
          pushText(inner, next);
        } else {
          pushText(inner, `\\${next}`);
        }
        this.pos += 2;
      } else if (ch === "`") {
        inner.push({ type: "cmdsub", node: this.readBacktick() });
      } else if (this.startsWith("$((")) {
        this.pos += 1;
        inner.push({ type: "arith", expr: parseArith(this.readArithInner()) });
      } else if (this.startsWith("$(")) {
        inner.push({ type: "cmdsub", node: this.readCmdSub() });
      } else if (ch === "$") {
        const part = this.readDollar();
        if (part.type === "text") pushText(inner, part.value);
        else inner.push(part);
      } else {
        pushText(inner, ch);
        this.pos += 1;
      }
    }
    throw new ParseFailure("aspas duplas sem fechar");
  }

  /** Reads `$name`, `${name}`, `${name:-x}`, `$1`, `$#`, `$@` or `$?`; a lone `$` stays text. */
  readDollar(): VarPart | { readonly type: "text"; readonly value: string } {
    this.pos += 1; // consume $
    if (this.peekChar() === "{") {
      this.pos += 1;
      const start = this.pos;
      while (this.pos < this.src.length && this.src[this.pos] !== "}") {
        this.pos += 1;
      }
      if (this.pos >= this.src.length) {
        throw new ParseFailure("expansão ${...} sem fechar }");
      }
      const body = this.src.slice(start, this.pos);
      this.pos += 1;
      if (body.includes("[")) throw new ParseFailure("o treino não entende arrays");
      const m = /^([A-Za-z_][A-Za-z0-9_]*|\d+|[#@?])(?::-([^]*))?$/.exec(body);
      if (m === null) {
        throw new ParseFailure(`variável inválida em \${${body}}`);
      }
      return m[2] !== undefined
        ? { type: "var", name: m[1]!, fallback: m[2] }
        : { type: "var", name: m[1]! };
    }

    const first = this.peekChar();
    if (first !== undefined && (/^[0-9]$/.test(first) || SPECIAL_VARS.has(first))) {
      this.pos += 1;
      return { type: "var", name: first };
    }
    if (first !== undefined && /^[A-Za-z_]$/.test(first)) {
      const start = this.pos;
      while (this.pos < this.src.length && /^[A-Za-z0-9_]$/.test(this.src[this.pos]!)) {
        this.pos += 1;
      }
      return { type: "var", name: this.src.slice(start, this.pos) };
    }

    return { type: "text", value: "$" };
  }
}
