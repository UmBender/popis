import type { Problem } from "../core/problem";
import { GDB_CMD_KIND_LABELS, type GdbCmdKind } from "../gdb/cmd-drill";
import { GDB_OUT_KIND_LABELS, type GdbOutKind } from "../gdb/out-drill";
import { REGEX_KIND_LABELS, type RegexItemKind } from "../regex/types";
import { SHELL_DRILL_KIND_LABELS, type ShellDrillKind } from "../shell/drill";
import {
  DEFAULT_TEXT_SETTINGS,
  textConfigLabel,
  type TimeOption,
  type WordCountOption,
} from "../typing/text";

const SKILL_LABELS: Readonly<Record<string, string>> = {
  "arithmetic.add": "Adição",
  "arithmetic.sub": "Subtração",
  "arithmetic.mul": "Multiplicação",
  "arithmetic.div": "Divisão",
  "factoring.monic": "Quadrática mônica",
  "factoring.nonmonic": "Quadrática não mônica",
  "factoring.common": "Fator comum",
  "factoring.special": "Produtos notáveis",
  "factoring.cubic": "Cúbica",
  "factoring.twovar": "Duas variáveis",
  "division.cpp-div": "C++ /",
  "division.cpp-mod": "C++ %",
  "division.floor": "Piso",
  "division.ceil": "Teto",
  "division.mod": "mod",
  "division.inequality": "Desigualdade",
  "algebra.expand": "Expandir",
  "algebra.simplify": "Simplificar",
  "algebra.square": "Completar o quadrado",
  "algebra.divide": "Dividir",
  "estimation.complexity": "Complexidade",
  "estimation.magnitude": "Ordem de grandeza",
  "estimation.overflow": "Overflow",
  "sums.sum": "Somatório",
  "sums.loop": "Laços",
  "primes.spf": "Menor fator primo",
  "absolute.distance": "Distância",
  "absolute.solve": "Equação",
  "absolute.count": "Contagem",
  "absolute.min-sum": "Soma mínima",
  "absolute.manhattan": "Manhattan",
};

/** The answer as shown to the player: "2) int64" for a multiple-choice one. */
export function answerText(problem: Problem): string {
  const choice = problem.choices?.[Number(problem.answer) - 1];
  return choice === undefined ? problem.answer : `${problem.answer}) ${choice}`;
}

export function skillLabel(skill: string): string {
  if (skill.startsWith("gdb.cmd.")) {
    const kind = skill.slice("gdb.cmd.".length);
    if (Object.hasOwn(GDB_CMD_KIND_LABELS, kind)) {
      return GDB_CMD_KIND_LABELS[kind as GdbCmdKind];
    }
  }
  if (skill.startsWith("gdb.out.")) {
    const kind = skill.slice("gdb.out.".length);
    if (Object.hasOwn(GDB_OUT_KIND_LABELS, kind)) {
      return GDB_OUT_KIND_LABELS[kind as GdbOutKind];
    }
  }
  if (skill.startsWith("shell.")) {
    const kind = skill.slice("shell.".length);
    if (Object.hasOwn(SHELL_DRILL_KIND_LABELS, kind)) {
      return SHELL_DRILL_KIND_LABELS[kind as ShellDrillKind];
    }
  }
  if (skill.startsWith("regex.")) {
    const kind = skill.slice("regex.".length);
    if (Object.hasOwn(REGEX_KIND_LABELS, kind)) {
      return REGEX_KIND_LABELS[kind as RegexItemKind];
    }
  }
  return SKILL_LABELS[skill] ?? skill;
}

/** Milliseconds as seconds with two decimals and a decimal comma: "1,50 s". */
export function seconds(ms: number): string {
  return `${(ms / 1000).toFixed(2).replace(".", ",")} s`;
}

function parseBool(value: string | undefined): boolean | undefined {
  if (value === "true") return true;
  if (value === "false") return false;
  return undefined;
}

function parseSize(value: string | undefined): number | undefined {
  if (value === undefined || !/^[1-9]\d*$/.test(value)) return undefined;
  return Number(value);
}

/** Turns a raw text-typing config key into a readable label; other text is returned unchanged. */
export function readableConfigLabel(label: string): string {
  const parts = label.split(":");
  const language = parts[1];
  if (language !== "pt" && language !== "en") return label;
  if (parts[0] === "quote" && parts.length === 3) {
    const lenientAccents = parseBool(parts[2]);
    if (lenientAccents === undefined) return label;
    return textConfigLabel({ ...DEFAULT_TEXT_SETTINGS, source: "quote", language, lenientAccents });
  }
  if (parts[0] !== "words" || parts.length !== 8) return label;
  const listSize = parts[2] === "200" ? 200 : parts[2] === "1000" ? 1000 : undefined;
  const mode = parts[3];
  const size = parseSize(parts[4]);
  const punctuation = parseBool(parts[5]);
  const numbers = parseBool(parts[6]);
  const lenientAccents = parseBool(parts[7]);
  if (
    listSize === undefined ||
    (mode !== "time" && mode !== "words") ||
    size === undefined ||
    punctuation === undefined ||
    numbers === undefined ||
    lenientAccents === undefined
  ) {
    return label;
  }
  return textConfigLabel({
    ...DEFAULT_TEXT_SETTINGS,
    source: "words",
    language,
    listSize,
    mode,
    seconds: size as TimeOption,
    wordCount: size as WordCountOption,
    punctuation,
    numbers,
    lenientAccents,
  });
}
