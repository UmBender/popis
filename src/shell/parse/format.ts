import { formatArith } from "./arith";
import type { DqPart, Redirection, ShellNode, TestExpr, VarPart, Word, WordPart } from "./ast";
import { RESERVED_WORDS, SAFE_UNQUOTED_RE, TEST_TOKENS } from "./lexicon";

// ---------------------------------------------------------------------------
// Formatting
// ---------------------------------------------------------------------------

function quoteLiteral(value: string, forceQuote: boolean): string {
  if (value.length === 0) return "''";
  if (!forceQuote && SAFE_UNQUOTED_RE.test(value)) {
    return value;
  }
  if (!value.includes("'")) {
    return `'${value}'`;
  }
  const escaped = value.replace(/[\\"$`]/g, "\\$&");
  return `"${escaped}"`;
}

function formatVar(part: VarPart, next: WordPart | undefined): string {
  if (part.fallback !== undefined) return `\${${part.name}:-${part.fallback}}`;
  const needsBraces =
    (part.name.length > 1 && /^\d+$/.test(part.name)) ||
    (next?.type === "text" && /^[A-Za-z0-9_]/.test(next.value));
  return needsBraces ? `\${${part.name}}` : `$${part.name}`;
}

function formatDq(parts: readonly DqPart[]): string {
  const inner = parts
    .map((part, idx) => {
      switch (part.type) {
        case "text":
          return part.value.replace(/[\\"$`]/g, "\\$&");
        case "var":
          return formatVar(part, parts[idx + 1]);
        case "cmdsub":
          return `$(${formatShell(part.node)})`;
        case "arith":
          return `$((${formatArith(part.expr)}))`;
      }
    })
    .join("");
  return `"${inner}"`;
}

function formatWord(word: Word): string {
  if (word.parts.length === 1 && word.parts[0]?.type === "text") {
    const val = word.parts[0].value;
    return quoteLiteral(val, RESERVED_WORDS.has(val));
  }
  return word.parts
    .map((part, idx) => {
      switch (part.type) {
        case "text":
          return quoteLiteral(part.value, false);
        case "var":
          return formatVar(part, word.parts[idx + 1]);
        case "cmdsub":
          return `$(${formatShell(part.node)})`;
        case "procsub":
          return `<(${formatShell(part.node)})`;
        case "arith":
          return `$((${formatArith(part.expr)}))`;
        case "dq":
          return formatDq(part.parts);
      }
    })
    .join("");
}

function formatTestWord(word: Word): string {
  const text = wordText(word);
  if (text !== null && TEST_TOKENS.has(text)) return quoteLiteral(text, true);
  return formatWord(word);
}

function formatTest(expr: TestExpr): string {
  const paren = (e: TestExpr, wrap: boolean) => (wrap ? `( ${formatTest(e)} )` : formatTest(e));
  switch (expr.type) {
    case "unary":
      return `${expr.op} ${formatTestWord(expr.arg)}`;
    case "binary":
      return `${formatTestWord(expr.left)} ${expr.op} ${formatTestWord(expr.right)}`;
    case "not":
      return `! ${paren(expr.expr, expr.expr.type === "and" || expr.expr.type === "or")}`;
    case "and":
      return `${paren(expr.left, expr.left.type === "or")} && ${paren(
        expr.right,
        expr.right.type === "and" || expr.right.type === "or",
      )}`;
    case "or":
      return `${formatTest(expr.left)} || ${paren(expr.right, expr.right.type === "or")}`;
  }
}

function formatRedir(redir: Redirection): string {
  if (redir.op === "2>&1") return "2>&1";
  return `${redir.op} ${formatWord(redir.target)}`;
}

/** Formats a parsed shell AST back to one-line bash source (round-trips with `parseShell`, AC-1). */
export function formatShell(node: ShellNode): string {
  switch (node.kind) {
    case "command":
      return [...node.words.map(formatWord), ...node.redirs.map(formatRedir)].join(" ");
    case "pipeline":
      return node.stages.map(formatShell).join(" | ");
    case "list": {
      let out = formatShell(node.first);
      for (const item of node.rest) {
        const piece = formatShell(item.node);
        out += item.op === ";" ? `; ${piece}` : ` ${item.op} ${piece}`;
      }
      return out;
    }
    case "for":
      return `for ${node.variable} in ${node.items.map(formatWord).join(" ")}; do ${formatShell(node.body)}; done`;
    case "while":
    case "until":
      return `${node.kind} ${formatShell(node.condition)}; do ${formatShell(node.body)}; done`;
    case "funcdef":
      return `${node.name}() { ${formatShell(node.body)}; }`;
    case "if": {
      const branches = node.branches
        .map(
          (b, i) =>
            `${i === 0 ? "if" : "elif"} ${formatShell(b.condition)}; then ${formatShell(b.body)};`,
        )
        .join(" ");
      const elsePart = node.elseBody !== null ? ` else ${formatShell(node.elseBody)};` : "";
      return `${branches}${elsePart} fi`;
    }
    case "case": {
      const arms = node.arms
        .map(
          (arm) =>
            `${arm.patterns.map(formatWord).join(" | ")}) ${arm.body !== null ? formatShell(arm.body) : ""};;`,
        )
        .join(" ");
      return `case ${formatWord(node.word)} in ${arms} esac`;
    }
    case "forarith": {
      const parts = [node.init, node.condition, node.step].map((e) =>
        e !== null ? formatArith(e) : "",
      );
      return `for (( ${parts.join("; ")} )); do ${formatShell(node.body)}; done`;
    }
    case "test":
      return `[[ ${formatTest(node.expr)} ]]`;
    case "arith":
      return `(( ${formatArith(node.expr)} ))`;
    case "group":
      return `{ ${formatShell(node.body)}; }`;
    case "redirect":
      return `${formatShell(node.body)} ${node.redirs.map(formatRedir).join(" ")}`;
  }
}

/** Returns the literal string of a word if it has no variables or substitutions, else null. */
export function wordText(word: Word): string | null {
  if (word.parts.length === 1 && word.parts[0]?.type === "text") {
    return word.parts[0].value;
  }
  return null;
}

/** Formats a single word for display. */
export function wordDisplay(word: Word): string {
  return formatWord(word);
}
