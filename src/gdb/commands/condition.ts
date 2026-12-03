function stripOuterParens(raw: string): string {
  let s = raw.trim();
  while (s.startsWith("(") && s.endsWith(")")) {
    let depth = 0;
    let wrapsWhole = true;
    for (let i = 0; i < s.length; i++) {
      if (s[i] === "(") depth += 1;
      else if (s[i] === ")") depth -= 1;
      if (depth === 0 && i < s.length - 1) {
        wrapsWhole = false;
        break;
      }
    }
    if (!wrapsWhole) break;
    s = s.slice(1, -1).trim();
  }
  return s;
}

const TOKEN_RE = /==|!=|<=|>=|&&|\|\||->|::|<<|>>|\d+|[a-zA-Z_]\w*|[+\-*/%<>=!&|^~.,[\]():]/g;

export function tokenizeExpr(expr: string): string[] | null {
  const trimmed = expr.trim();
  if (trimmed.length === 0) return null;
  const tokens: string[] = [];
  let pos = 0;
  for (const m of trimmed.matchAll(TOKEN_RE)) {
    const idx = m.index;
    if (trimmed.slice(pos, idx).trim().length > 0) return null;
    tokens.push(m[0]);
    pos = idx + m[0].length;
  }
  if (trimmed.slice(pos).trim().length > 0) return null;
  return tokens;
}

const BINARY_OPS = new Set([
  "==",
  "!=",
  "<",
  "<=",
  ">",
  ">=",
  "&&",
  "||",
  "+",
  "-",
  "*",
  "/",
  "%",
  "=",
  "&",
  "|",
  "^",
  "<<",
  ">>",
]);

const UNARY_PREFIX_PREV = new Set([
  "",
  "(",
  "[",
  ",",
  "==",
  "!=",
  "<",
  "<=",
  ">",
  ">=",
  "&&",
  "||",
  "+",
  "-",
  "*",
  "/",
  "%",
  "=",
  "!",
  "~",
  "&",
]);

export function formatTokens(tokens: readonly string[]): string {
  let out = "";
  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i] as string;
    const prev = i > 0 ? (tokens[i - 1] as string) : "";
    const isUnary =
      (tok === "-" || tok === "+" || tok === "*" || tok === "&" || tok === "!" || tok === "~") &&
      UNARY_PREFIX_PREV.has(prev);
    if (isUnary) {
      out += tok;
    } else if (BINARY_OPS.has(tok)) {
      out += ` ${tok} `;
    } else if (tok === ",") {
      out += ", ";
    } else {
      out += tok;
    }
  }
  return out.replace(/\s+/g, " ").trim();
}

export function normalizeExpr(raw: string): string | null {
  const tokens = tokenizeExpr(stripOuterParens(raw));
  if (tokens === null || tokens.length === 0) return null;
  return formatTokens(tokens);
}

/** Finds index of a top-level (depth 0) operator in `tokens`, or -1. */
export function findTopLevel(tokens: readonly string[], targets: ReadonlySet<string>): number {
  let depth = 0;
  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i] as string;
    if (tok === "(" || tok === "[") depth += 1;
    else if (tok === ")" || tok === "]") depth -= 1;
    else if (depth === 0 && targets.has(tok)) return i;
  }
  return -1;
}

const COMPARE_OPS = new Set(["==", "!=", "<", "<=", ">", ">="]);

function normalizeSingleCondition(tokens: readonly string[]): string | null {
  if (tokens.length === 0) return null;

  const cmpIdx = findTopLevel(tokens, COMPARE_OPS);
  if (cmpIdx < 0) return formatTokens(tokens);
  if (cmpIdx === 0 || cmpIdx === tokens.length - 1) return null;

  const op = tokens[cmpIdx] as string;
  const lhs = normalizeExpr(formatTokens(tokens.slice(0, cmpIdx)));
  const rhs = normalizeExpr(formatTokens(tokens.slice(cmpIdx + 1)));
  if (lhs === null || rhs === null) return null;

  if (op === "==" || op === "!=") {
    return lhs <= rhs ? `${lhs} ${op} ${rhs}` : `${rhs} ${op} ${lhs}`;
  }
  if (op === ">") return `${rhs} < ${lhs}`;
  if (op === ">=") return `${rhs} <= ${lhs}`;
  return `${lhs} ${op} ${rhs}`;
}

/**
 * Normalizes a C++ boolean condition (used in `break … if` and `condition`).
 * Rejects bare `=` assignment inside conditions (T25 AC-2).
 */
export function normalizeCondition(raw: string): string | null {
  const stripped = stripOuterParens(raw);
  const tokens = tokenizeExpr(stripped);
  if (tokens === null || tokens.length === 0) return null;
  if (tokens.includes("=")) return null;

  const splitTop = (toks: readonly string[], sep: string): string[][] => {
    const parts: string[][] = [];
    let cur: string[] = [];
    let depth = 0;
    for (const t of toks) {
      if (t === "(" || t === "[") depth += 1;
      else if (t === ")" || t === "]") depth -= 1;
      if (depth === 0 && t === sep) {
        parts.push(cur);
        cur = [];
      } else {
        cur.push(t);
      }
    }
    parts.push(cur);
    return parts;
  };

  const orParts = splitTop(tokens, "||");
  const normOr: string[] = [];
  for (const orToks of orParts) {
    const unwrappedOr = tokenizeExpr(stripOuterParens(formatTokens(orToks)));
    if (unwrappedOr === null) return null;
    const andParts = splitTop(unwrappedOr, "&&");
    const normAnd: string[] = [];
    for (const part of andParts) {
      const inner = tokenizeExpr(stripOuterParens(formatTokens(part)));
      if (inner === null) return null;
      const norm = normalizeSingleCondition(inner);
      if (norm === null) return null;
      normAnd.push(norm);
    }
    normOr.push(normAnd.join(" && "));
  }
  return normOr.join(" || ");
}
