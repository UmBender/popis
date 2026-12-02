import {
  formatShell,
  parseShell,
  wordDisplay,
  wordText,
  type ListOp,
  type ShellNode,
  type SimpleCommand,
  type Word,
} from "../parse";
import {
  litWord,
  normalizeForItem,
  normalizeRedirs,
  normalizeTest,
  normalizeWord,
  testToArith,
} from "./normalize-words";
import { FLAG_SPECS, type CheckOptions, type FlagSpec } from "./shared";

function normalizeGppArgs(args: readonly Word[]): Word[] {
  const flagUnits: string[][] = [];
  const positionals: Word[] = [];

  for (let i = 0; i < args.length; i++) {
    const w = args[i]!;
    const txt = wordText(w);
    if (txt === null) {
      positionals.push(w);
      continue;
    }
    if (txt === "-o" || txt === "-x") {
      const val = args[i + 1];
      if (val !== undefined) {
        flagUnits.push([txt, wordDisplay(val)]);
        i += 1;
      } else {
        flagUnits.push([txt]);
      }
    } else if (txt.startsWith("-o") && txt.length > 2) {
      flagUnits.push(["-o", txt.slice(2)]);
    } else if (txt.startsWith("-fsanitize=")) {
      const list = txt.slice("-fsanitize=".length).split(",").sort().join(",");
      flagUnits.push([`-fsanitize=${list}`]);
    } else if (txt.startsWith("-") && txt.length > 1) {
      flagUnits.push([txt]);
    } else {
      positionals.push(w);
    }
  }

  flagUnits.sort((a, b) => a.join(" ").localeCompare(b.join(" ")));
  const out: Word[] = [];
  for (const unit of flagUnits) {
    for (const piece of unit) {
      const parsed = parseShell(`echo ${piece}`);
      if (parsed.ok && parsed.node.kind === "command" && parsed.node.words[1] !== undefined) {
        out.push(parsed.node.words[1]);
      } else {
        out.push(litWord(piece));
      }
    }
  }
  return [...out, ...positionals];
}

function normalizeFlagCommand(args: readonly Word[], spec: FlagSpec): Word[] {
  const flagUnits: { readonly key: string; readonly words: readonly Word[] }[] = [];
  const positionals: Word[] = [];
  const valueFlags = spec.valueFlags ?? new Set<string>();
  const shortAlias = spec.shortAlias ?? {};
  let afterDoubleDash = false;

  for (let i = 0; i < args.length; i++) {
    const w = args[i]!;
    const txt = wordText(w);
    if (afterDoubleDash || txt === null || !txt.startsWith("-") || txt === "-") {
      positionals.push(w);
      continue;
    }
    if (txt === "--") {
      afterDoubleDash = true;
      continue;
    }

    // `--long=value`
    const eqIdx = txt.indexOf("=");
    if (txt.startsWith("--") && eqIdx > 2) {
      const flag = txt.slice(0, eqIdx);
      const val = txt.slice(eqIdx + 1);
      const mapped = spec.longMap[flag] ?? flag;
      flagUnits.push({ key: `${mapped} ${val}`, words: [litWord(mapped), litWord(val)] });
      continue;
    }

    // `--long`
    if (txt.startsWith("--")) {
      const mapped = spec.longMap[txt] ?? txt;
      if (valueFlags.has(mapped) && args[i + 1] !== undefined) {
        const val = args[i + 1]!;
        i += 1;
        flagUnits.push({
          key: `${mapped} ${wordDisplay(val)}`,
          words: [litWord(mapped), val],
        });
      } else {
        flagUnits.push({ key: mapped, words: [litWord(mapped)] });
      }
      continue;
    }

    // Numeric shorthand like `head -10` / `tail -20`
    if (spec.numericDashFlag !== undefined && /^-\d+$/.test(txt)) {
      const num = txt.slice(1);
      flagUnits.push({
        key: `${spec.numericDashFlag} ${num}`,
        words: [litWord(spec.numericDashFlag), litWord(num)],
      });
      continue;
    }

    // Attached value flag like `-n10`
    if (txt.length > 2 && valueFlags.has(txt.slice(0, 2))) {
      const flag = txt.slice(0, 2);
      const val = txt.slice(2);
      flagUnits.push({ key: `${flag} ${val}`, words: [litWord(flag), litWord(val)] });
      continue;
    }

    // Single short flag with value
    if (txt.length === 2 && valueFlags.has(txt)) {
      const next = args[i + 1];
      if (next !== undefined) {
        i += 1;
        flagUnits.push({ key: `${txt} ${wordDisplay(next)}`, words: [litWord(txt), next] });
      } else {
        flagUnits.push({ key: txt, words: [litWord(txt)] });
      }
      continue;
    }

    // Grouped short flags `-la` -> `-a`, `-l`
    for (const ch of txt.slice(1)) {
      const raw = `-${ch}`;
      const mapped = shortAlias[raw] ?? raw;
      flagUnits.push({ key: mapped, words: [litWord(mapped)] });
    }
  }

  flagUnits.sort((a, b) => a.key.localeCompare(b.key));
  const out: Word[] = [];
  for (const u of flagUnits) out.push(...u.words);
  return [...out, ...positionals];
}

function normalizeCommandWords(words: readonly Word[], options?: CheckOptions): Word[] {
  const normWords = words.map((w) => normalizeWord(w, options));
  const head = wordText(normWords[0]!);
  if (head === null) return normWords;

  if (head === ".") {
    return [litWord("source"), ...normWords.slice(1)];
  }
  if (head === ":") {
    return [litWord("true")];
  }
  if (head === "seq") {
    const a1 = normWords[1] !== undefined ? wordText(normWords[1]) : null;
    const a2 = normWords[2] !== undefined ? wordText(normWords[2]) : null;
    if (normWords.length === 3 && a1 === "1" && a2 !== null && /^\d+$/.test(a2)) {
      return [litWord("seq"), litWord(a2)];
    }
    return normWords;
  }
  if (head === "time" && normWords.length >= 2) {
    return [litWord("time"), ...normalizeCommandWords(normWords.slice(1), options)];
  }
  if (head === "timeout" && normWords.length >= 2) {
    const durWord = normWords[1]!;
    const durTxt = wordText(durWord);
    const normDur =
      durTxt !== null && /^\d+s$/.test(durTxt) ? litWord(durTxt.slice(0, -1)) : durWord;
    const rest = normWords.slice(2);
    const normRest = rest.length > 0 ? normalizeCommandWords(rest, options) : [];
    return [litWord("timeout"), normDur, ...normRest];
  }
  if (head === "g++") {
    return [litWord("g++"), ...normalizeGppArgs(normWords.slice(1))];
  }
  if (head === "alias" && normWords.length === 2) {
    const raw = wordText(normWords[1]!);
    const eq = raw !== null ? raw.indexOf("=") : -1;
    if (raw !== null && eq > 0) {
      const name = raw.slice(0, eq);
      const rhs = raw.slice(eq + 1);
      const inner = parseShell(rhs);
      if (inner.ok) {
        const normInner = formatShell(normalizeShell(inner.node, options));
        return [litWord("alias"), litWord(`${name}=${normInner}`)];
      }
    }
    return normWords;
  }

  const spec = FLAG_SPECS[head];
  if (spec !== undefined) {
    return [litWord(head), ...normalizeFlagCommand(normWords.slice(1), spec)];
  }
  return normWords;
}

/** Normalizes a shell AST for effect-based equivalence comparison (AC-2). */
export function normalizeShell(node: ShellNode, options?: CheckOptions): ShellNode {
  switch (node.kind) {
    case "command":
      return {
        kind: "command",
        words: normalizeCommandWords(node.words, options),
        redirs: normalizeRedirs(node.redirs, options),
      };
    case "pipeline":
      return {
        kind: "pipeline",
        stages: node.stages.map((s) => normalizeShell(s, options)),
      };
    case "list": {
      const mapOp = (op: ListOp): ListOp => (options?.allowSemicolon && op === ";" ? "&&" : op);
      return {
        kind: "list",
        first: normalizeShell(node.first, options),
        rest: node.rest.map((r) => ({ op: mapOp(r.op), node: normalizeShell(r.node, options) })),
      };
    }
    case "for": {
      const items = node.items.map((item) => {
        const txt = wordText(item);
        const brace = txt !== null ? /^\{1\.\.(\d+)\}$/.exec(txt) : null;
        if (brace !== null) {
          const seqNode: SimpleCommand = {
            kind: "command",
            words: [litWord("seq"), litWord(brace[1]!)],
            redirs: [],
          };
          return { parts: [{ type: "cmdsub" as const, node: seqNode }] };
        }
        return normalizeForItem(item, options);
      });
      return {
        kind: "for",
        variable: node.variable,
        items,
        body: normalizeShell(node.body, options),
      };
    }
    case "while":
      return {
        kind: "while",
        condition: normalizeShell(node.condition, options),
        body: normalizeShell(node.body, options),
      };
    case "funcdef":
      return {
        kind: "funcdef",
        name: node.name,
        body: normalizeShell(node.body, options),
      };
    case "if":
      return {
        kind: "if",
        branches: node.branches.map((b) => ({
          condition: normalizeShell(b.condition, options),
          body: normalizeShell(b.body, options),
        })),
        elseBody: node.elseBody !== null ? normalizeShell(node.elseBody, options) : null,
      };
    case "until":
      return {
        kind: "until",
        condition: normalizeShell(node.condition, options),
        body: normalizeShell(node.body, options),
      };
    case "case":
      return {
        kind: "case",
        word: normalizeWord(node.word, options),
        arms: node.arms.map((arm) => ({
          patterns: arm.patterns.map((p) => normalizeWord(p, options)),
          body: arm.body !== null ? normalizeShell(arm.body, options) : null,
        })),
      };
    case "forarith":
      return { ...node, body: normalizeShell(node.body, options) };
    case "test": {
      const expr = normalizeTest(node.expr, options);
      const arith = testToArith(expr);
      return arith !== null ? { kind: "arith", expr: arith } : { kind: "test", expr };
    }
    case "arith":
      return node;
    case "group":
      return { kind: "group", body: normalizeShell(node.body, options) };
    case "redirect":
      return {
        kind: "redirect",
        body: normalizeShell(node.body, options),
        redirs: normalizeRedirs(node.redirs, options),
      };
  }
}
