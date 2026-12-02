import { parseArith } from "./arith";
import type {
  ArithExpr,
  ArithForNode,
  CaseArm,
  CaseNode,
  FuncDefNode,
  GroupNode,
  IfNode,
  ListOp,
  ParseResult,
  Redirection,
  ShellNode,
  SimpleCommand,
  TestBinaryOp,
  TestExpr,
  TestNode,
  TestUnaryOp,
  UntilNode,
  WhileNode,
  Word,
} from "./ast";
import { wordText } from "./format";
import {
  CLOSERS,
  IDENT_RE,
  ParseFailure,
  TEST_BINARY_WORD_OPS,
  TEST_UNARY_OPS,
  UNSUPPORTED_COMMANDS,
  UNSUPPORTED_KEYWORDS,
  isWordStop,
  type WordToken,
} from "./lexicon";
import { Scanner } from "./scanner";

// ---------------------------------------------------------------------------
// Shell parser
// ---------------------------------------------------------------------------

class Parser extends Scanner {
  parseList(stopWords: ReadonlySet<string>, stopParen: boolean): ShellNode {
    this.skipBlank();
    const first = this.parsePipeline(stopWords, stopParen);
    const rest: { readonly op: ListOp; readonly node: ShellNode }[] = [];

    while (true) {
      this.skipSpaces();
      if (this.pos >= this.src.length) break;
      if (stopParen && this.peekChar() === ")") break;
      if (this.startsWith(";;")) break;

      let op: ListOp;
      if (this.startsWith("&&")) {
        op = "&&";
        this.pos += 2;
      } else if (this.startsWith("||")) {
        op = "||";
        this.pos += 2;
      } else if (this.peekChar() === ";" || this.peekChar() === "\n") {
        op = ";";
        this.pos += 1;
      } else if (this.peekChar() === "&" && !this.startsWith("&>")) {
        throw new ParseFailure("o treino não entende execução em segundo plano (&)");
      } else {
        break;
      }

      this.skipBlank();
      if (op === ";") {
        if (this.pos >= this.src.length) break;
        if (stopParen && this.peekChar() === ")") break;
        if (this.startsWith(";;")) break;
        this.rejectReservedFuncName();
        const kw = this.peekUnquotedWord();
        if (kw !== null && (stopWords.has(kw) || CLOSERS.has(kw))) break;
      }

      const next = this.parsePipeline(stopWords, stopParen);
      rest.push({ op, node: next });
    }

    return rest.length === 0 ? first : { kind: "list", first, rest };
  }

  parsePipeline(stopWords: ReadonlySet<string>, stopParen: boolean): ShellNode {
    this.skipSpaces();
    const first = this.parseStage(stopWords, stopParen);
    const stages: ShellNode[] = [first];

    while (true) {
      this.skipSpaces();
      if (this.peekChar() === "|" && !this.startsWith("||")) {
        this.pos += 1;
        this.skipBlank();
        stages.push(this.parseStage(stopWords, stopParen));
      } else {
        break;
      }
    }

    return stages.length === 1 ? first : { kind: "pipeline", stages };
  }

  parseStage(stopWords: ReadonlySet<string>, stopParen: boolean): ShellNode {
    this.skipSpaces();
    if (this.pos >= this.src.length) {
      throw new ParseFailure("esperado um comando");
    }
    this.rejectReservedFuncName();
    if (this.startsWith("((")) {
      return { kind: "arith", expr: parseArith(this.readArithInner()) };
    }
    if (this.startsWith("<<<")) {
      throw new ParseFailure("o treino não entende here-string (<<<)");
    }
    if (this.startsWith("<<")) {
      throw new ParseFailure("o treino não entende here-doc (<<)");
    }
    if (this.startsWith("[[") && !isWordStop(this.src, this.pos + 2)) {
      throw new ParseFailure("coloque espaço depois de [[ e antes de ]]");
    }

    const kw = this.peekUnquotedWord();
    if (kw !== null) {
      if (stopWords.has(kw)) {
        throw new ParseFailure(`esperado um comando antes de ${kw}`);
      }
      if (UNSUPPORTED_KEYWORDS.has(kw)) {
        throw new ParseFailure(`o treino não entende ${kw}`);
      }
      switch (kw) {
        case "for":
          return this.withRedirs(this.parseFor());
        case "while":
        case "until":
          return this.withRedirs(this.parseLoop(kw));
        case "if":
          return this.withRedirs(this.parseIf());
        case "case":
          return this.withRedirs(this.parseCase());
        case "{":
          return this.withRedirs(this.parseGroup());
        case "[[":
          return this.parseTest();
      }
    }

    // Function definition: `name() { body; }`
    if (kw !== null && IDENT_RE.test(kw)) {
      const saved = this.pos;
      this.pos += kw.length;
      this.skipSpaces();
      if (this.startsWith("()")) {
        this.pos += 2;
        return this.parseFuncBody(kw);
      }
      this.pos = saved;
    }

    return this.parseSimpleCommand(stopWords, stopParen);
  }

  /** Wraps a compound command in a redirect node when redirections follow it (`done < in1`). */
  withRedirs(node: ShellNode): ShellNode {
    const redirs: Redirection[] = [];
    while (true) {
      this.skipSpaces();
      if (this.startsWith("<<")) break;
      const redir = this.tryReadRedir();
      if (redir === null) break;
      redirs.push(redir);
    }
    return redirs.length === 0 ? node : { kind: "redirect", body: node, redirs };
  }

  parseFor(): ShellNode {
    this.pos += 3; // consume "for"
    this.skipSpaces();
    if (this.startsWith("((")) return this.parseArithFor();
    const varName = this.peekUnquotedWord();
    if (varName === null || !IDENT_RE.test(varName)) {
      throw new ParseFailure("esperado nome de variável após for");
    }
    this.pos += varName.length;
    this.skipSpaces();
    if (this.peekUnquotedWord() !== "in") {
      throw new ParseFailure("esperado in no laço for");
    }
    this.pos += 2;

    const items: Word[] = [];
    while (true) {
      this.skipSpaces();
      if (this.pos >= this.src.length) {
        throw new ParseFailure("laço for incompleto: faltou ; do ...; done");
      }
      if (this.peekChar() === ";" || this.peekChar() === "\n") {
        this.pos += 1;
        break;
      }
      if (this.peekUnquotedWord() === "do") break;
      items.push(this.readWord().word);
    }
    if (items.length === 0) {
      throw new ParseFailure("esperada a lista de valores após in no laço for");
    }

    const body = this.parseDoDone("for");
    return { kind: "for", variable: varName, items, body };
  }

  parseArithFor(): ArithForNode {
    const parts = this.readArithInner().split(";");
    if (parts.length !== 3) {
      throw new ParseFailure("for (( )) precisa de três partes separadas por ;");
    }
    const [init, condition, step] = parts.map((p) =>
      p.trim().length === 0 ? null : parseArith(p),
    ) as [ArithExpr | null, ArithExpr | null, ArithExpr | null];
    this.skipSpaces();
    if (this.peekChar() === ";") this.pos += 1;
    const body = this.parseDoDone("for");
    return { kind: "forarith", init, condition, step, body };
  }

  /** Reads `do … done` after a loop header. */
  parseDoDone(loop: string): ShellNode {
    this.skipBlank();
    if (this.peekUnquotedWord() !== "do") {
      throw new ParseFailure(`faltou do no laço ${loop}`);
    }
    this.pos += 2;
    const body = this.parseList(new Set(["done"]), false);
    this.skipSpaces();
    if (this.peekUnquotedWord() !== "done") {
      throw new ParseFailure(`faltou done para fechar o laço ${loop}`);
    }
    this.skipSpaces();
    this.pos += 4;
    return body;
  }

  parseLoop(kw: "while" | "until"): WhileNode | UntilNode {
    this.pos += kw.length;
    const condition = this.parseList(new Set(["do"]), false);
    const body = this.parseDoDone(kw);
    return { kind: kw, condition, body };
  }

  parseIf(): IfNode {
    this.pos += 2; // consume "if"
    const branches: { readonly condition: ShellNode; readonly body: ShellNode }[] = [];
    let elseBody: ShellNode | null = null;
    while (true) {
      const condition = this.parseList(new Set(["then"]), false);
      this.expectKeyword("then", "faltou then no if");
      const body = this.parseList(new Set(["elif", "else", "fi"]), false);
      branches.push({ condition, body });
      this.skipSpaces();
      const kw = this.peekUnquotedWord();
      this.skipSpaces();
      if (kw === "elif") {
        this.pos += 4;
        continue;
      }
      if (kw === "else") {
        this.pos += 4;
        elseBody = this.parseList(new Set(["fi"]), false);
        this.expectKeyword("fi", "faltou fi para fechar o if");
        break;
      }
      if (kw === "fi") {
        this.pos += 2;
        break;
      }
      throw new ParseFailure("faltou fi para fechar o if");
    }
    return { kind: "if", branches, elseBody };
  }

  parseCase(): CaseNode {
    this.pos += 4; // consume "case"
    this.skipSpaces();
    if (this.pos >= this.src.length || isWordStop(this.src, this.pos)) {
      throw new ParseFailure("esperada a palavra do case");
    }
    const word = this.readWord().word;
    this.skipBlank();
    if (this.peekUnquotedWord() !== "in") throw new ParseFailure("faltou in no case");
    this.skipSpaces();
    this.pos += 2;

    const arms: CaseArm[] = [];
    while (true) {
      this.skipBlank();
      if (this.pos >= this.src.length) throw new ParseFailure("faltou esac para fechar o case");
      if (this.peekUnquotedWord() === "esac") {
        this.skipSpaces();
        this.pos += 4;
        break;
      }
      if (this.peekChar() === "(") this.pos += 1;
      const patterns: Word[] = [];
      while (true) {
        this.skipSpaces();
        if (this.pos >= this.src.length || isWordStop(this.src, this.pos)) {
          throw new ParseFailure("esperado um padrão antes de ) no case");
        }
        patterns.push(this.readWord().word);
        this.skipSpaces();
        if (this.peekChar() === "|") {
          this.pos += 1;
        } else if (this.peekChar() === ")") {
          this.pos += 1;
          break;
        } else {
          throw new ParseFailure("faltou ) depois do padrão do case");
        }
      }
      this.skipBlank();
      let body: ShellNode | null = null;
      if (!this.startsWith(";;") && this.peekUnquotedWord() !== "esac") {
        body = this.parseList(new Set(["esac"]), false);
        this.skipBlank();
      }
      if (this.startsWith(";;")) {
        this.pos += 2;
      } else if (this.peekUnquotedWord() !== "esac") {
        throw new ParseFailure("faltou ;; no fim da opção do case");
      }
      arms.push({ patterns, body });
    }
    return { kind: "case", word, arms };
  }

  parseGroup(): GroupNode {
    this.skipSpaces();
    this.pos += 1; // consume {
    const body = this.parseList(new Set(["}"]), false);
    this.skipSpaces();
    if (this.peekUnquotedWord() !== "}") {
      throw new ParseFailure("faltou } para fechar o grupo { }");
    }
    this.skipSpaces();
    this.pos += 1;
    return { kind: "group", body };
  }

  // --- [[ … ]] ---

  parseTest(): TestNode {
    this.skipSpaces();
    this.pos += 2; // consume [[
    if (this.atTestEnd()) throw new ParseFailure("teste [[ ]] vazio");
    const expr = this.parseTestOr();
    this.skipSpaces();
    if (!this.atTestEnd()) {
      throw new ParseFailure("faltou ]] (com espaço antes) para fechar o teste");
    }
    this.pos += 2;
    return { kind: "test", expr };
  }

  atTestEnd(): boolean {
    this.skipSpaces();
    return this.startsWith("]]") && isWordStop(this.src, this.pos + 2);
  }

  atTestOp(op: string): boolean {
    this.skipSpaces();
    if (!this.startsWith(op)) return false;
    if (op === "<" || op === ">") return !this.startsWith(`${op}(`);
    return true;
  }

  parseTestOr(): TestExpr {
    let left = this.parseTestAnd();
    while (this.atTestOp("||")) {
      this.pos += 2;
      left = { type: "or", left, right: this.parseTestAnd() };
    }
    return left;
  }

  parseTestAnd(): TestExpr {
    let left = this.parseTestNot();
    while (this.atTestOp("&&")) {
      this.pos += 2;
      left = { type: "and", left, right: this.parseTestNot() };
    }
    return left;
  }

  parseTestNot(): TestExpr {
    if (this.peekUnquotedWord() === "!") {
      this.skipSpaces();
      this.pos += 1;
      return { type: "not", expr: this.parseTestNot() };
    }
    return this.parseTestPrimary();
  }

  readTestOperand(): Word {
    this.skipSpaces();
    if (
      this.pos >= this.src.length ||
      this.atTestEnd() ||
      isWordStop(this.src, this.pos) ||
      this.startsWith("&&") ||
      this.startsWith("||")
    ) {
      throw new ParseFailure("faltou um valor no teste [[ ]]");
    }
    return this.readWord().word;
  }

  parseTestPrimary(): TestExpr {
    this.skipSpaces();
    if (this.peekChar() === "(") {
      this.pos += 1;
      const inner = this.parseTestOr();
      this.skipSpaces();
      if (this.peekChar() !== ")") throw new ParseFailure("faltou ) no teste [[ ]]");
      this.pos += 1;
      return inner;
    }
    const first = this.readTestWordToken();
    if (!first.quoted && first.plainText !== null && TEST_UNARY_OPS.has(first.plainText)) {
      return {
        type: "unary",
        op: first.plainText as TestUnaryOp,
        arg: this.readTestOperand(),
      };
    }
    this.skipSpaces();
    if (!this.atTestEnd() && (this.atTestOp("<") || this.atTestOp(">"))) {
      const op = this.peekChar() as "<" | ">";
      this.pos += 1;
      return { type: "binary", op, left: first.word, right: this.readTestOperand() };
    }
    const opWord = this.peekUnquotedWord();
    if (opWord !== null && TEST_BINARY_WORD_OPS.has(opWord) && !this.atTestEnd()) {
      this.skipSpaces();
      this.pos += opWord.length;
      const op = (opWord === "=" ? "==" : opWord) as TestBinaryOp;
      return { type: "binary", op, left: first.word, right: this.readTestOperand() };
    }
    return { type: "unary", op: "-n", arg: first.word };
  }

  readTestWordToken(): WordToken {
    this.skipSpaces();
    if (
      this.pos >= this.src.length ||
      this.atTestEnd() ||
      isWordStop(this.src, this.pos) ||
      this.startsWith("&&") ||
      this.startsWith("||")
    ) {
      throw new ParseFailure("faltou um valor no teste [[ ]]");
    }
    return this.readWord();
  }

  parseFuncBody(name: string): FuncDefNode {
    this.skipBlank();
    if (this.peekUnquotedWord() !== "{") {
      throw new ParseFailure(`faltou { no corpo da função ${name}`);
    }
    this.skipSpaces();
    this.pos += 1;
    const body = this.parseList(new Set(["}"]), false);
    this.skipSpaces();
    if (this.peekUnquotedWord() !== "}") {
      throw new ParseFailure(`faltou } para fechar a função ${name}`);
    }
    this.skipSpaces();
    this.pos += 1;
    return { kind: "funcdef", name, body };
  }

  parseSimpleCommand(stopWords: ReadonlySet<string>, stopParen: boolean): SimpleCommand {
    const words: Word[] = [];
    const redirs: Redirection[] = [];

    while (true) {
      this.skipSpaces();
      if (this.pos >= this.src.length) break;
      const ch = this.peekChar()!;
      if (ch === "|" || ch === ";" || ch === "\n") break;
      if (ch === ")" && stopParen) break;
      if (ch === "&" && !this.startsWith("&>")) break;
      if (this.startsWith("<<<")) {
        throw new ParseFailure("o treino não entende here-string (<<<)");
      }
      if (this.startsWith("<<")) {
        throw new ParseFailure("o treino não entende here-doc (<<)");
      }

      const kw = this.peekUnquotedWord();
      if (kw !== null && stopWords.has(kw)) break;

      const redir = this.tryReadRedir();
      if (redir !== null) {
        redirs.push(redir);
        continue;
      }

      if (ch === "(" || ch === ")") {
        const prev = words[words.length - 1];
        const prevText = prev !== undefined ? wordText(prev) : null;
        if (ch === "(" && prevText !== null && /^[A-Za-z_][A-Za-z0-9_]*=$/.test(prevText)) {
          throw new ParseFailure("o treino não entende arrays");
        }
        throw new ParseFailure(`parêntese inesperado ${ch}`);
      }

      const tok = this.readWord();
      if (words.length === 0 && !tok.quoted && tok.plainText !== null) {
        if (UNSUPPORTED_COMMANDS.has(tok.plainText)) {
          throw new ParseFailure(`o treino não entende ${tok.plainText}`);
        }
      }
      words.push(tok.word);
    }

    if (words.length === 0) {
      throw new ParseFailure("esperado um comando");
    }
    return { kind: "command", words, redirs };
  }

  readBacktick(): ShellNode {
    const end = this.src.indexOf("`", this.pos + 1);
    if (end < 0) throw new ParseFailure("crase sem fechar");
    const inner = this.src.slice(this.pos + 1, end);
    this.pos = end + 1;
    const res = parseShell(inner);
    if (!res.ok) throw new ParseFailure(res.error);
    return res.node;
  }
}

/** Parses a bash script or command of the contest subset into an AST without throwing (AC-1). */
export function parseShell(input: string): ParseResult {
  const trimmed = input.trim();
  if (trimmed.length === 0) {
    return { ok: false, error: "comando vazio" };
  }
  try {
    const parser = new Parser(trimmed);
    const node = parser.parseList(new Set(), false);
    parser.skipBlank();
    if (parser.pos < parser.src.length) {
      const rest = parser.src.slice(parser.pos, parser.pos + 12);
      return { ok: false, error: `sintaxe inesperada perto de ${rest}` };
    }
    return { ok: true, node };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof ParseFailure ? err.message : "erro de sintaxe no comando",
    };
  }
}
