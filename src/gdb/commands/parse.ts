import {
  findTopLevel,
  formatTokens,
  normalizeCondition,
  normalizeExpr,
  tokenizeExpr,
} from "./condition";
import {
  GDB_CATCH_WORDS,
  GDB_INFO_WORDS,
  GDB_SET_V_WORDS,
  formatAmbiguous,
  resolveCommandName,
  resolveSubcommand,
} from "./resolve";
import type { Location, ParseResult } from "./types";

function parsePositiveInt(token: string): number | null {
  if (!/^\d+$/.test(token)) return null;
  const n = Number(token);
  return Number.isSafeInteger(n) && n >= 1 ? n : null;
}

function parseNonNegativeInt(token: string): number | null {
  if (!/^\d+$/.test(token)) return null;
  const n = Number(token);
  return Number.isSafeInteger(n) && n >= 0 ? n : null;
}

function parseLocation(token: string): Location | null {
  const colonIdx = token.lastIndexOf(":");
  if (colonIdx > 0 && colonIdx < token.length - 1) {
    const file = token.slice(0, colonIdx);
    const target = token.slice(colonIdx + 1);
    if (!/^[\w./-]+$/.test(file)) return null;
    const line = parsePositiveInt(target);
    if (line !== null) return { kind: "line", file, line };
    const cleanFunc = target.replace(/\(\)$/, "");
    if (/^[a-zA-Z_]\w*$/.test(cleanFunc)) return { kind: "func", file, func: cleanFunc };
    return null;
  }
  const line = parsePositiveInt(token);
  if (line !== null) return { kind: "line", line };
  const cleanFunc = token.replace(/\(\)$/, "");
  if (/^[a-zA-Z_]\w*$/.test(cleanFunc)) return { kind: "func", func: cleanFunc };
  return null;
}

function parseIdList(tokens: readonly string[]): readonly number[] | null {
  const ids: number[] = [];
  for (const tok of tokens) {
    const n = parsePositiveInt(tok);
    if (n === null) return null;
    ids.push(n);
  }
  return ids;
}

function parseAssignment(raw: string): { target: string; expr: string } | null {
  const tokens = tokenizeExpr(raw);
  if (tokens === null) return null;
  const eqIdx = findTopLevel(tokens, new Set(["="]));
  if (eqIdx <= 0 || eqIdx === tokens.length - 1) return null;
  const target = formatTokens(tokens.slice(0, eqIdx));
  const expr = normalizeExpr(formatTokens(tokens.slice(eqIdx + 1)));
  if (expr === null) return null;
  return { target, expr };
}

function parseBreak(rest: string, temporary: boolean): ParseResult {
  const trimmed = rest.trim();
  if (trimmed.length === 0) {
    return { ok: false, error: "Informe a linha ou função do ponto de parada." };
  }
  const ifMatch = /^(.*?)\s+if\s+(.+)$/.exec(trimmed);
  const locText = (ifMatch !== null ? (ifMatch[1] ?? "") : trimmed).trim();
  const at = parseLocation(locText);
  if (at === null) {
    return { ok: false, error: `Alvo inválido para breakpoint: "${locText}".` };
  }
  if (ifMatch !== null) {
    const condRaw = ifMatch[2] ?? "";
    const cond = normalizeCondition(condRaw);
    if (cond === null) {
      return {
        ok: false,
        error: condRaw.includes("=")
          ? "Condição inválida: use == para comparar em vez de =."
          : `Condição inválida: "${condRaw}".`,
      };
    }
    return { ok: true, action: { kind: "break", at, cond, temporary } };
  }
  return { ok: true, action: { kind: "break", at, temporary } };
}

function parseInfo(rest: string): ParseResult {
  const parts = rest.trim().split(/\s+/).filter(Boolean);
  const sub = parts[0];
  if (sub === undefined || parts.length > 1) {
    return { ok: false, error: "Informe o subcomando de info (ex.: breakpoints, locals, args)." };
  }
  const resolved = resolveSubcommand("info", sub, GDB_INFO_WORDS, {
    b: "breakpoints",
    breakpoints: "breakpoints",
    locals: "locals",
    args: "args",
    display: "display",
  });
  if (!resolved.ok) return resolved;
  const topic = resolved.command;
  if (topic === "breakpoints" || topic === "locals" || topic === "args" || topic === "display") {
    return { ok: true, action: { kind: "info", topic } };
  }
  return { ok: false, error: `Subcomando "info ${topic}" não faz parte deste treino.` };
}

function parseSet(rest: string): ParseResult {
  const trimmed = rest.trim();
  if (trimmed.length === 0) {
    return { ok: false, error: "Use set var <variável> = <valor>." };
  }
  const parts = trimmed.split(/\s+/);
  const first = parts[0] as string;
  const afterFirst = trimmed.slice(first.length).trim();

  if (!first.includes("=") && afterFirst.length > 0 && !afterFirst.startsWith("=")) {
    if (first === "v" || first === "va") {
      const matches = GDB_SET_V_WORDS.filter((w) => w.startsWith(first));
      return { ok: false, error: formatAmbiguous("set command", first, matches) };
    }
    if (first === "var" || "variable".startsWith(first)) {
      const assigned = parseAssignment(afterFirst);
      if (assigned === null) {
        return { ok: false, error: "Atribuição inválida. Use: set var <variável> = <valor>." };
      }
      return { ok: true, action: { kind: "set-var", ...assigned } };
    }
  }

  const assigned = parseAssignment(trimmed);
  if (assigned !== null) {
    return { ok: true, action: { kind: "set-var", ...assigned } };
  }
  return { ok: false, error: "Atribuição inválida. Use: set var <variável> = <valor>." };
}

function parseWatch(mode: "watch" | "rwatch" | "awatch", rest: string): ParseResult {
  let body = rest.trim();
  let location = false;
  if (body.startsWith("-location ") || body.startsWith("-l ")) {
    location = true;
    body = body.replace(/^-l(?:ocation)?\s+/, "").trim();
  }
  const expr = normalizeExpr(body);
  if (expr === null) {
    return { ok: false, error: `Informe a expressão para ${mode}.` };
  }
  return { ok: true, action: { kind: "watch", mode, location, expr } };
}

/** Parses one gdb command line into a normalized `GdbAction`. */
export function parseCommand(text: string): ParseResult {
  const trimmed = text.trim();
  if (trimmed.length === 0) return { ok: true, action: { kind: "repeat" } };

  const spaceIdx = trimmed.search(/\s/);
  const head = spaceIdx < 0 ? trimmed : trimmed.slice(0, spaceIdx);
  const rest = spaceIdx < 0 ? "" : trimmed.slice(spaceIdx + 1).trim();

  if (head === "gdb") {
    const parts = rest.split(/\s+/).filter(Boolean);
    if (parts.length !== 1) return { ok: false, error: "Use: gdb ./<executável>." };
    const prog = (parts[0] as string).replace(/^\.\//, "");
    if (!/^[\w./-]+$/.test(prog)) return { ok: false, error: "Nome de executável inválido." };
    return { ok: true, action: { kind: "launch", program: prog } };
  }

  const resolved = resolveCommandName(head);
  if (!resolved.ok) return resolved;

  switch (resolved.command) {
    case "run": {
      if (rest.length === 0) return { ok: true, action: { kind: "run" } };
      const redir = /^<\s*([\w./-]+)$/.exec(rest);
      if (redir !== null) return { ok: true, action: { kind: "run", inputFile: redir[1] } };
      return { ok: false, error: "Formato inválido para run (ex.: run ou run < in.txt)." };
    }
    case "start":
      return rest.length === 0
        ? { ok: true, action: { kind: "start" } }
        : { ok: false, error: "start não recebe argumentos neste treino." };
    case "kill":
      return rest.length === 0
        ? { ok: true, action: { kind: "kill" } }
        : { ok: false, error: "kill não recebe argumentos." };
    case "quit":
      return rest.length === 0
        ? { ok: true, action: { kind: "quit" } }
        : { ok: false, error: "quit não recebe argumentos." };
    case "break":
      return parseBreak(rest, false);
    case "tbreak":
      return parseBreak(rest, true);
    case "info":
      return parseInfo(rest);
    case "delete":
    case "disable":
    case "enable": {
      const ids = rest.length === 0 ? [] : parseIdList(rest.split(/\s+/));
      if (ids === null) {
        return { ok: false, error: `Número de breakpoint inválido em ${resolved.command}.` };
      }
      return { ok: true, action: { kind: "bp-op", op: resolved.command, ids } };
    }
    case "condition": {
      const m = /^(\d+)\s+(.+)$/.exec(rest);
      if (m === null) return { ok: false, error: "Use: condition <N> <condição>." };
      const id = parsePositiveInt(m[1] as string);
      const condRaw = m[2] as string;
      const cond = normalizeCondition(condRaw);
      if (id === null || cond === null) {
        return {
          ok: false,
          error: condRaw.includes("=")
            ? "Condição inválida: use == para comparar em vez de =."
            : "Use: condition <N> <condição>.",
        };
      }
      return { ok: true, action: { kind: "condition", id, cond } };
    }
    case "ignore": {
      const parts = rest.split(/\s+/).filter(Boolean);
      if (parts.length !== 2) return { ok: false, error: "Use: ignore <N> <contagem>." };
      const id = parsePositiveInt(parts[0] as string);
      const count = parseNonNegativeInt(parts[1] as string);
      if (id === null || count === null) {
        return { ok: false, error: "Use números válidos em ignore <N> <contagem>." };
      }
      return { ok: true, action: { kind: "ignore", id, count } };
    }
    case "next":
    case "step": {
      if (rest.length === 0) {
        return { ok: true, action: { kind: "step", mode: resolved.command, count: 1 } };
      }
      const count = parsePositiveInt(rest);
      if (count === null) {
        return { ok: false, error: `Contagem inválida para ${resolved.command}.` };
      }
      return { ok: true, action: { kind: "step", mode: resolved.command, count } };
    }
    case "continue": {
      if (rest.length === 0) return { ok: true, action: { kind: "continue", count: 1 } };
      const count = parsePositiveInt(rest);
      if (count === null) return { ok: false, error: "Contagem inválida para continue." };
      return { ok: true, action: { kind: "continue", count } };
    }
    case "finish":
      return rest.length === 0
        ? { ok: true, action: { kind: "finish" } }
        : { ok: false, error: "finish não recebe argumentos." };
    case "until": {
      if (rest.length === 0) return { ok: true, action: { kind: "until" } };
      const at = parseLocation(rest);
      return at !== null
        ? { ok: true, action: { kind: "until", at } }
        : { ok: false, error: `Alvo inválido para until: "${rest}".` };
    }
    case "advance": {
      const at = parseLocation(rest);
      return at !== null
        ? { ok: true, action: { kind: "advance", at } }
        : { ok: false, error: "Informe a linha ou função para advance." };
    }
    case "print": {
      const assigned = parseAssignment(rest);
      if (assigned !== null) {
        return { ok: true, action: { kind: "set-var", ...assigned } };
      }
      const expr = normalizeExpr(rest);
      return expr !== null
        ? { ok: true, action: { kind: "print", expr } }
        : { ok: false, error: "Informe uma expressão válida para print." };
    }
    case "display": {
      const expr = normalizeExpr(rest);
      return expr !== null
        ? { ok: true, action: { kind: "display", expr } }
        : { ok: false, error: "Informe uma expressão válida para display." };
    }
    case "undisplay": {
      const ids = rest.length === 0 ? [] : parseIdList(rest.split(/\s+/));
      if (ids === null) return { ok: false, error: "Número de display inválido." };
      return { ok: true, action: { kind: "undisplay", ids } };
    }
    case "list": {
      if (rest.length === 0) return { ok: true, action: { kind: "list" } };
      const at = parseLocation(rest);
      return at !== null
        ? { ok: true, action: { kind: "list", at } }
        : { ok: false, error: `Alvo inválido para list: "${rest}".` };
    }
    case "backtrace": {
      if (rest.length === 0) return { ok: true, action: { kind: "backtrace" } };
      const count = parsePositiveInt(rest);
      return count !== null
        ? { ok: true, action: { kind: "backtrace", count } }
        : { ok: false, error: "Contagem inválida para backtrace." };
    }
    case "frame": {
      const index = parseNonNegativeInt(rest);
      return index !== null
        ? { ok: true, action: { kind: "frame", index } }
        : { ok: false, error: "Informe o número do frame (0, 1, 2...)." };
    }
    case "up":
    case "down": {
      if (rest.length === 0) {
        return { ok: true, action: { kind: "frame-shift", dir: resolved.command, count: 1 } };
      }
      const count = parsePositiveInt(rest);
      return count !== null
        ? { ok: true, action: { kind: "frame-shift", dir: resolved.command, count } }
        : { ok: false, error: `Contagem inválida para ${resolved.command}.` };
    }
    case "watch":
    case "rwatch":
    case "awatch":
      return parseWatch(resolved.command, rest);
    case "set":
      return parseSet(rest);
    case "call": {
      const expr = normalizeExpr(rest);
      return expr !== null
        ? { ok: true, action: { kind: "call", expr } }
        : { ok: false, error: "Informe a chamada de função para call." };
    }
    case "catch": {
      const parts = rest.split(/\s+/).filter(Boolean);
      const sub = parts[0];
      if (sub === undefined || parts.length > 1) {
        return { ok: false, error: "Use: catch throw." };
      }
      const subRes = resolveSubcommand("catch", sub, GDB_CATCH_WORDS, {});
      if (!subRes.ok) return subRes;
      if (subRes.command === "throw") {
        return { ok: true, action: { kind: "catch", event: "throw" } };
      }
      return {
        ok: false,
        error: `Subcomando "catch ${subRes.command}" não faz parte deste treino.`,
      };
    }
    default:
      return {
        ok: false,
        error: `Comando "${resolved.command}" existe no gdb, mas não é o esperado aqui.`,
      };
  }
}
