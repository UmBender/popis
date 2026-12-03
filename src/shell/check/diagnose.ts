import {
  formatShell,
  wordDisplay,
  wordText,
  type ShellNode,
  type SimpleCommand,
  type TestExpr,
  type Word,
} from "../parse";
import type { CheckOptions } from "./shared";

/** Direct child nodes of a node, in source order. */
function childNodes(node: ShellNode): ShellNode[] {
  switch (node.kind) {
    case "command":
    case "test":
    case "arith":
      return [];
    case "pipeline":
      return [...node.stages];
    case "list":
      return [node.first, ...node.rest.map((r) => r.node)];
    case "for":
    case "forarith":
    case "funcdef":
    case "group":
    case "redirect":
      return [node.body];
    case "while":
    case "until":
      return [node.condition, node.body];
    case "if":
      return [
        ...node.branches.flatMap((b) => [b.condition, b.body]),
        ...(node.elseBody !== null ? [node.elseBody] : []),
      ];
    case "case":
      return node.arms.flatMap((a) => (a.body !== null ? [a.body] : []));
  }
}

function allNodes(node: ShellNode): ShellNode[] {
  return [node, ...childNodes(node).flatMap(allNodes)];
}

function commandsOf(node: ShellNode): SimpleCommand[] {
  return allNodes(node).filter((n): n is SimpleCommand => n.kind === "command");
}

function flatTest(e: TestExpr): TestExpr[] {
  if (e.type === "not") return [e, ...flatTest(e.expr)];
  if (e.type === "and" || e.type === "or") return [e, ...flatTest(e.left), ...flatTest(e.right)];
  return [e];
}

function testExprsOf(node: ShellNode): TestExpr[] {
  return allNodes(node).flatMap((n) => (n.kind === "test" ? flatTest(n.expr) : []));
}

function wordsOf(node: ShellNode): Word[] {
  return allNodes(node).flatMap((n): Word[] => {
    switch (n.kind) {
      case "command":
        return [...n.words, ...n.redirs.flatMap((r) => (r.op === "2>&1" ? [] : [r.target]))];
      case "for":
        return [...n.items];
      case "case":
        return [n.word];
      case "test":
        return flatTest(n.expr).flatMap((e) =>
          e.type === "unary" ? [e.arg] : e.type === "binary" ? [e.left, e.right] : [],
        );
      default:
        return [];
    }
  });
}

/** Variable names expanded inside double quotes (`inQuotes`) or outside them. */
function varNames(node: ShellNode, inQuotes: boolean): Set<string> {
  const names = new Set<string>();
  for (const word of wordsOf(node)) {
    for (const part of word.parts) {
      if (part.type === "dq" && inQuotes) {
        for (const p of part.parts) if (p.type === "var") names.add(p.name);
      } else if (part.type === "var" && !inQuotes) {
        names.add(part.name);
      }
    }
  }
  return names;
}

function describeNode(node: ShellNode): string {
  switch (node.kind) {
    case "command":
      return wordText(node.words[0]!) ?? wordDisplay(node.words[0]!);
    case "list":
      return describeNode(node.first);
    case "pipeline":
      return describeNode(node.stages[0]!);
    case "redirect":
      return describeNode(node.body);
    case "forarith":
      return "for";
    case "test":
      return "[[ ]]";
    case "arith":
      return "(( ))";
    case "group":
      return "{ }";
    case "funcdef":
      return "uma função";
    default:
      return node.kind;
  }
}

function hasDottedForItem(node: ShellNode): boolean {
  return allNodes(node).some(
    (n) =>
      n.kind === "for" &&
      n.items.some((w) => w.parts[0]?.type === "text" && w.parts[0].value.startsWith("./")),
  );
}

/** Script-specific near misses (T54 AC-2), found anywhere in the typed script. */
function diagnoseScript(
  typed: ShellNode,
  expected: ShellNode,
  options?: CheckOptions,
): string | null {
  const expCmds = commandsOf(expected);
  const gotCmds = commandsOf(typed);

  const assigned = new Set(
    expCmds.flatMap((c) => {
      const m = /^([A-Za-z_][A-Za-z0-9_]*)=/.exec(wordText(c.words[0]!) ?? "");
      return m !== null ? [m[1]!] : [];
    }),
  );
  const spaced = gotCmds.find(
    (c) =>
      assigned.has(wordText(c.words[0]!) ?? "") &&
      c.words[1] !== undefined &&
      wordText(c.words[1]) === "=",
  );
  if (spaced !== undefined) {
    const name = wordText(spaced.words[0]!) ?? "";
    return `tire os espaços em volta do =: escreva ${name}=valor (com espaço, o bash roda um comando chamado ${name})`;
  }

  const textCompare = (e: TestExpr) => e.type === "binary" && (e.op === "<" || e.op === ">");
  if (testExprsOf(typed).some(textCompare) && !testExprsOf(expected).some(textCompare)) {
    return "dentro de [[ ]], < e > comparam texto (10 < 9 dá verdadeiro); para números use -lt e -gt, ou (( ))";
  }

  if (options?.strictQuotes) {
    const quoted = varNames(expected, true);
    const bare = [...varNames(typed, false)].find((name) => quoted.has(name));
    if (bare !== undefined) {
      return `coloque aspas: "$${bare}" (sem aspas, um nome com espaço vira duas palavras)`;
    }
  }

  const failsWithCode = expCmds.some(
    (c) => wordText(c.words[0]!) === "exit" && c.words.length > 1 && wordText(c.words[1]!) !== "0",
  );
  const bareExit = gotCmds.some((c) => wordText(c.words[0]!) === "exit" && c.words.length === 1);
  if (failsWithCode && bareExit) {
    return "exit sem código devolve o código do último comando; use exit 1 para indicar falha";
  }

  if (options?.exactPaths && hasDottedForItem(typed) && !hasDottedForItem(expected)) {
    return "o objetivo mostra o nome do arquivo: use o padrão sem ./ na frente";
  }
  return null;
}

/** First differing child pair of two nodes with the same shape, for a deeper diagnosis. */
function firstDifferingChildren(
  typed: ShellNode,
  expected: ShellNode,
): readonly [ShellNode, ShellNode] | null {
  if (typed.kind !== expected.kind) return null;
  const a = childNodes(typed);
  const b = childNodes(expected);
  if (a.length !== b.length) return null;
  for (let i = 0; i < a.length; i++) {
    if (!nodesEqual(a[i]!, b[i]!)) return [a[i]!, b[i]!];
  }
  return null;
}

/** Structural equality of two normalized shell ASTs. */
export function nodesEqual(a: ShellNode, b: ShellNode): boolean {
  return formatShell(a) === formatShell(b);
}

function hasBreak(node: ShellNode): boolean {
  if (node.kind === "command") return wordText(node.words[0]!) === "break";
  if (node.kind === "list") return hasBreak(node.first) || node.rest.some((r) => hasBreak(r.node));
  if (node.kind === "pipeline") return node.stages.some(hasBreak);
  return false;
}

export function diagnoseMismatch(
  typed: ShellNode,
  expected: ShellNode,
  options?: CheckOptions,
): string {
  // Loop missing || break
  if (
    (expected.kind === "for" || expected.kind === "while") &&
    typed.kind === expected.kind &&
    hasBreak(expected.body) &&
    !hasBreak(typed.body)
  ) {
    return "faltou || break no laço para parar no primeiro caso que difere";
  }

  // Semicolon when && is required
  if (expected.kind === "list" && typed.kind === "list" && !options?.allowSemicolon) {
    const semiForAnd = expected.rest.some((r, i) => r.op === "&&" && typed.rest[i]?.op === ";");
    if (semiForAnd) {
      return "use && no lugar de ; para só continuar se o comando anterior der certo";
    }
  }

  const scriptReason = diagnoseScript(typed, expected, options);
  if (scriptReason !== null) return scriptReason;

  if (expected.kind === "command" && typed.kind === "command") {
    const expCmd = wordText(expected.words[0]!);
    const gotCmd = wordText(typed.words[0]!);

    if (expCmd !== gotCmd) {
      return `esperado ${expCmd ?? wordDisplay(expected.words[0]!)}, mas você usou ${gotCmd ?? wordDisplay(typed.words[0]!)}`;
    }

    // Redirection direction swap (> instead of <)
    const expHasIn = expected.redirs.some((r) => r.op === "<");
    const gotHasIn = typed.redirs.some((r) => r.op === "<");
    const expHasOut = expected.redirs.some((r) => r.op === ">");
    const gotHasOut = typed.redirs.some((r) => r.op === ">");
    if (expHasIn && !gotHasIn && gotHasOut && !expHasOut) {
      return "usou > (saída) no lugar de < (entrada)";
    }
    if (expHasOut && !gotHasOut && gotHasIn && !expHasIn) {
      return "usou < (entrada) no lugar de > (saída)";
    }

    // Wrong 2>&1 order (2>&1 > file vs > file 2>&1)
    if (
      expected.redirs.some((r) => r.op === "&>") &&
      typed.redirs.some((r) => r.op === "2>&1") &&
      typed.redirs.some((r) => r.op === ">")
    ) {
      return "coloque > arquivo antes de 2>&1 (ou use &> arquivo)";
    }

    const expArgs = expected.words.slice(1).map(wordDisplay);
    const gotArgs = typed.words.slice(1).map(wordDisplay);

    if (expCmd === "diff") {
      if (expArgs.includes("-Z") && !gotArgs.includes("-Z")) {
        return gotArgs.includes("-w")
          ? "use -Z (espaço no fim da linha) em vez de -w (todos os espaços)"
          : "faltou -Z no diff para ignorar espaço no fim da linha";
      }
      if (expArgs.includes("-w") && !gotArgs.includes("-w")) {
        return "faltou -w no diff para ignorar todos os espaços";
      }
    }
    if (expCmd === "ulimit") {
      if (expArgs.length > gotArgs.length) {
        return "ulimit precisa de um valor após a flag (ex.: ulimit -s unlimited ou KB)";
      }
    }
    if (expCmd === "g++") {
      if (expArgs.includes("-O2") && !gotArgs.includes("-O2")) {
        return "faltou -O2 para compilar com otimização igual ao juiz";
      }
      if (expArgs.includes("-D_GLIBCXX_DEBUG") && !gotArgs.includes("-D_GLIBCXX_DEBUG")) {
        return "faltou -D_GLIBCXX_DEBUG para checar limites da STL";
      }
    }
    if (expCmd === "mkdir" && expArgs.includes("-p") && !gotArgs.includes("-p")) {
      return "faltou -p no mkdir para criar pastas intermediárias";
    }
    if (expCmd === "sort" && expArgs.includes("-n") && !gotArgs.includes("-n")) {
      return "faltou -n no sort para ordenar numericamente";
    }
    if (expCmd === "timeout") {
      return "verifique o tempo limite e o executável passado ao timeout";
    }
  }

  if (options?.hint !== undefined) return options.hint;

  if (typed.kind !== expected.kind) {
    const want = describeNode(expected);
    const got = describeNode(typed);
    if (want !== got) return `esperado ${want}, mas você usou ${got}`;
  }

  const inner = typed.kind !== "command" ? firstDifferingChildren(typed, expected) : null;
  if (inner !== null) return diagnoseMismatch(inner[0], inner[1], options);

  return "comando ou flags diferentes do esperado";
}
