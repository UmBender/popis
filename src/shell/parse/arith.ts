import type { ArithAssignOp, ArithBinaryOp, ArithExpr } from "./ast";
import { ParseFailure, isSpace, isSpecialName } from "./lexicon";

// ---------------------------------------------------------------------------
// Arithmetic (`$(( … ))`, `(( … ))`, `for (( … ))`)
// ---------------------------------------------------------------------------

type ArithToken =
  | { readonly t: "num"; readonly v: number }
  | { readonly t: "name"; readonly v: string }
  | { readonly t: "op"; readonly v: string };

const ARITH_TWO = ["++", "--", "+=", "-=", "*=", "/=", "%=", "||", "&&", "==", "!=", "<=", ">="];
const ARITH_ONE = "+-*/%<>!=()";
const ARITH_PREC: Readonly<Record<ArithBinaryOp, number>> = {
  "||": 1,
  "&&": 2,
  "==": 3,
  "!=": 3,
  "<": 4,
  "<=": 4,
  ">": 4,
  ">=": 4,
  "+": 5,
  "-": 5,
  "*": 6,
  "/": 6,
  "%": 6,
};
const ASSIGN_OPS: ReadonlySet<string> = new Set(["=", "+=", "-=", "*=", "/=", "%="]);

function arithError(detail: string): ParseFailure {
  return new ParseFailure(`expressão aritmética inválida: ${detail}`);
}

function tokenizeArith(src: string): ArithToken[] {
  const tokens: ArithToken[] = [];
  let i = 0;
  while (i < src.length) {
    const ch = src[i]!;
    if (isSpace(ch) || ch === "\n") {
      i += 1;
    } else if (/[0-9]/.test(ch)) {
      const m = /^\d+/.exec(src.slice(i))![0];
      tokens.push({ t: "num", v: Number(m) });
      i += m.length;
    } else if (ch === "$") {
      const rest = src.slice(i + 1);
      const m =
        /^\{([A-Za-z_][A-Za-z0-9_]*|\d+|[#?])\}/.exec(rest) ??
        /^([A-Za-z_][A-Za-z0-9_]*|\d|[#?])/.exec(rest);
      if (m === null) throw arithError(`perto de ${src.slice(i, i + 6)}`);
      tokens.push({ t: "name", v: m[1]! });
      i += 1 + m[0].length;
    } else if (/[A-Za-z_]/.test(ch)) {
      const m = /^[A-Za-z_][A-Za-z0-9_]*/.exec(src.slice(i))![0];
      tokens.push({ t: "name", v: m });
      i += m.length;
    } else {
      const two = src.slice(i, i + 2);
      if (ARITH_TWO.includes(two)) {
        tokens.push({ t: "op", v: two });
        i += 2;
      } else if (ARITH_ONE.includes(ch)) {
        tokens.push({ t: "op", v: ch });
        i += 1;
      } else {
        throw arithError(`perto de ${src.slice(i, i + 6)}`);
      }
    }
  }
  return tokens;
}

class ArithParser {
  readonly tokens: readonly ArithToken[];
  i = 0;

  constructor(tokens: readonly ArithToken[]) {
    this.tokens = tokens;
  }

  peek(): ArithToken | undefined {
    return this.tokens[this.i];
  }

  isOp(v: string, offset = 0): boolean {
    const tok = this.tokens[this.i + offset];
    return tok?.t === "op" && tok.v === v;
  }

  parseAssign(): ArithExpr {
    const tok = this.peek();
    const next = this.tokens[this.i + 1];
    if (tok?.t === "name" && next?.t === "op" && ASSIGN_OPS.has(next.v)) {
      this.i += 2;
      return {
        type: "assign",
        op: next.v as ArithAssignOp,
        name: tok.v,
        value: this.parseAssign(),
      };
    }
    return this.parseBinary(1);
  }

  parseBinary(minPrec: number): ArithExpr {
    let left = this.parseUnary();
    while (true) {
      const tok = this.peek();
      if (tok?.t !== "op" || !(tok.v in ARITH_PREC)) break;
      const op = tok.v as ArithBinaryOp;
      const prec = ARITH_PREC[op];
      if (prec < minPrec) break;
      this.i += 1;
      const right = this.parseBinary(prec + 1);
      left = { type: "binary", op, left, right };
    }
    return left;
  }

  parseUnary(): ArithExpr {
    const tok = this.peek();
    if (tok?.t === "op" && (tok.v === "-" || tok.v === "!")) {
      this.i += 1;
      return { type: "unary", op: tok.v, arg: this.parseUnary() };
    }
    if (tok?.t === "op" && (tok.v === "++" || tok.v === "--")) {
      const name = this.tokens[this.i + 1];
      if (name?.t !== "name") throw arithError(`${tok.v} precisa de uma variável`);
      this.i += 2;
      return { type: "incdec", op: tok.v, prefix: true, name: name.v };
    }
    const primary = this.parsePrimary();
    if (primary.type === "name" && (this.isOp("++") || this.isOp("--"))) {
      const op = (this.peek() as { readonly v: "++" | "--" }).v;
      this.i += 1;
      return { type: "incdec", op, prefix: false, name: primary.name };
    }
    return primary;
  }

  parsePrimary(): ArithExpr {
    const tok = this.peek();
    if (tok === undefined) throw arithError("faltou um valor no fim da conta");
    this.i += 1;
    if (tok.t === "num") return { type: "num", value: tok.v };
    if (tok.t === "name") return { type: "name", name: tok.v };
    if (tok.v === "(") {
      const inner = this.parseAssign();
      if (!this.isOp(")")) throw arithError("faltou )");
      this.i += 1;
      return inner;
    }
    throw arithError(`${tok.v} inesperado`);
  }
}

export function parseArith(src: string): ArithExpr {
  const tokens = tokenizeArith(src);
  if (tokens.length === 0) throw arithError("conta vazia");
  const parser = new ArithParser(tokens);
  const expr = parser.parseAssign();
  const rest = parser.peek();
  if (rest !== undefined) {
    throw arithError(`${rest.t === "op" ? rest.v : String(rest.v)} inesperado`);
  }
  return expr;
}

function arithPrec(expr: ArithExpr): number {
  switch (expr.type) {
    case "assign":
      return 0;
    case "binary":
      return ARITH_PREC[expr.op];
    case "unary":
      return 7;
    default:
      return 8;
  }
}

/** Formats an arithmetic expression with the fewest parentheses that keep its tree (T54 AC-1). */
export function formatArith(expr: ArithExpr): string {
  switch (expr.type) {
    case "num":
      return String(expr.value);
    case "name":
      return isSpecialName(expr.name) ? `$${expr.name}` : expr.name;
    case "unary": {
      const arg = formatArith(expr.arg);
      const simple = expr.arg.type === "num" || expr.arg.type === "name";
      return simple ? `${expr.op}${arg}` : `${expr.op}(${arg})`;
    }
    case "binary": {
      const prec = ARITH_PREC[expr.op];
      const l = formatArith(expr.left);
      const r = formatArith(expr.right);
      const left = arithPrec(expr.left) < prec ? `(${l})` : l;
      const right = arithPrec(expr.right) <= prec ? `(${r})` : r;
      return `${left} ${expr.op} ${right}`;
    }
    case "assign":
      return `${expr.name} ${expr.op} ${formatArith(expr.value)}`;
    case "incdec":
      return expr.prefix ? `${expr.op}${expr.name}` : `${expr.name}${expr.op}`;
  }
}
