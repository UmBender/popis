import {
  wordDisplay,
  type ArithBinaryOp,
  type ArithExpr,
  type DqPart,
  type Redirection,
  type TestExpr,
  type Word,
  type WordPart,
} from "../parse";
import { normalizeShell } from "./normalize";
import type { CheckOptions } from "./shared";

export function litWord(value: string): Word {
  return { parts: [{ type: "text", value }] };
}

function normalizeDqPart(part: DqPart, options?: CheckOptions): DqPart {
  return part.type === "cmdsub"
    ? { type: "cmdsub", node: normalizeShell(part.node, options) }
    : part;
}

function mergeTexts(parts: readonly WordPart[]): WordPart[] {
  const out: WordPart[] = [];
  for (const part of parts) {
    const prev = out[out.length - 1];
    if (part.type === "text" && prev?.type === "text") {
      out[out.length - 1] = { type: "text", value: prev.value + part.value };
    } else {
      out.push(part);
    }
  }
  return out;
}

/** Normalizes substitutions inside a word; double quotes drop unless `strictQuotes` (T54 AC-2). */
export function normalizeWord(word: Word, options?: CheckOptions): Word {
  const parts = word.parts.flatMap((part): WordPart[] => {
    if (part.type === "cmdsub") {
      return [{ type: "cmdsub", node: normalizeShell(part.node, options) }];
    }
    if (part.type === "procsub") {
      return [{ type: "procsub", dir: "<", node: normalizeShell(part.node, options) }];
    }
    if (part.type === "dq") {
      const inner = part.parts.map((p) => normalizeDqPart(p, options));
      return options?.strictQuotes ? [{ type: "dq", parts: inner }] : inner;
    }
    return [part];
  });
  return { parts: mergeTexts(parts) };
}

/** `./in*` reads as `in*` in a for list unless the objective shows the name (`exactPaths`). */
export function normalizeForItem(word: Word, options?: CheckOptions): Word {
  const norm = normalizeWord(word, options);
  const first = norm.parts[0];
  if (options?.exactPaths || first?.type !== "text" || !first.value.startsWith("./")) return norm;
  if (first.value.length <= 2) return norm;
  return { parts: [{ type: "text", value: first.value.slice(2) }, ...norm.parts.slice(1)] };
}

const NUMERIC_TEST_OPS: Readonly<Record<string, ArithBinaryOp>> = {
  "-eq": "==",
  "-ne": "!=",
  "-lt": "<",
  "-le": "<=",
  "-gt": ">",
  "-ge": ">=",
};

function wordToArith(word: Word): ArithExpr | null {
  if (word.parts.length !== 1) return null;
  const part = word.parts[0]!;
  const single = part.type === "dq" && part.parts.length === 1 ? part.parts[0]! : part;
  if (single.type === "text" && /^\d+$/.test(single.value)) {
    return { type: "num", value: Number(single.value) };
  }
  if (single.type === "var" && single.fallback === undefined) {
    return { type: "name", name: single.name };
  }
  return null;
}

/** `[[ $n -lt 5 ]]` and `(( n < 5 ))` compare the same numbers (T54 AC-2). */
export function testToArith(expr: TestExpr): ArithExpr | null {
  switch (expr.type) {
    case "binary": {
      const op = NUMERIC_TEST_OPS[expr.op];
      const left = wordToArith(expr.left);
      const right = wordToArith(expr.right);
      return op !== undefined && left !== null && right !== null
        ? { type: "binary", op, left, right }
        : null;
    }
    case "not": {
      const arg = testToArith(expr.expr);
      return arg !== null ? { type: "unary", op: "!", arg } : null;
    }
    case "and":
    case "or": {
      const left = testToArith(expr.left);
      const right = testToArith(expr.right);
      return left !== null && right !== null
        ? { type: "binary", op: expr.type === "and" ? "&&" : "||", left, right }
        : null;
    }
    case "unary":
      return null;
  }
}

export function normalizeTest(expr: TestExpr, options?: CheckOptions): TestExpr {
  switch (expr.type) {
    case "unary":
      return { type: "unary", op: expr.op, arg: normalizeWord(expr.arg, options) };
    case "binary":
      return {
        type: "binary",
        op: expr.op,
        left: normalizeWord(expr.left, options),
        right: normalizeWord(expr.right, options),
      };
    case "not":
      return { type: "not", expr: normalizeTest(expr.expr, options) };
    case "and":
    case "or":
      return {
        type: expr.type,
        left: normalizeTest(expr.left, options),
        right: normalizeTest(expr.right, options),
      };
  }
}

export function normalizeRedirs(
  redirs: readonly Redirection[],
  options?: CheckOptions,
): Redirection[] {
  const mapped: Redirection[] = redirs.map((r) =>
    r.op === "2>&1" ? r : { op: r.op, target: normalizeWord(r.target, options) },
  );

  // Merge `> file 2>&1` into `&> file` (preserving `2>&1 > file` as distinct!).
  const merged: Redirection[] = [];
  for (let i = 0; i < mapped.length; i++) {
    const cur = mapped[i]!;
    const next = mapped[i + 1];
    if (cur.op === ">" && next?.op === "2>&1") {
      merged.push({ op: "&>", target: cur.target });
      i += 1;
    } else {
      merged.push(cur);
    }
  }

  const hasOrderSensitiveDup = merged.some((r) => r.op === "2>&1");
  if (hasOrderSensitiveDup) {
    // Only `<` is completely independent of `2>&1`; keep stdout/stderr redirs in order.
    const inputs = merged.filter((r) => r.op === "<").sort(compareRedir);
    const rest = merged.filter((r) => r.op !== "<");
    return [...inputs, ...rest];
  }

  return [...merged].sort(compareRedir);
}

function compareRedir(a: Redirection, b: Redirection): number {
  return redirKey(a).localeCompare(redirKey(b));
}

export function redirKey(r: Redirection): string {
  return r.op === "2>&1" ? "2>&1" : `${r.op}:${wordDisplay(r.target)}`;
}
