import type { LevelTipItem } from "../ui/common/LevelPicker";
import type { RegexDialect } from "./compile";
import { REGEX_FAMILIES } from "./drill/generate";
import type { RegexItem } from "./types";

/** The 5 cumulative levels of Regex Prática (ADR-T100-1). */
export type RegexLevel = 1 | 2 | 3 | 4 | 5;

/** Either a level 1..5 or "all" for uniform draw across all 31 families. */
export type RegexSelection = RegexLevel | "all";

export const REGEX_LEVELS: readonly RegexLevel[] = [1, 2, 3, 4, 5];

export const REGEX_LEVEL_NAMES: Readonly<Record<RegexLevel, string>> = {
  1: "Básico",
  2: "Repetição e âncoras",
  3: "Padrões compostos",
  4: "Extrair grupos",
  5: "Trocar texto",
};

export const REGEX_LEVEL_FAMILIES: Readonly<Record<RegexLevel, readonly string[]>> = {
  1: ["case-header", "test-status", "diff-line", "blank-line", "cpp-ident", "dot", "negated-class"],
  2: [
    "trailing-space",
    "signed-int",
    "decimal",
    "anchors",
    "quantifier",
    "alternation",
    "word-boundary",
  ],
  3: ["date", "time", "ipv4", "judge-log", "sci-num", "repeated-token", "bounds"],
  4: ["case-answer", "time-ms", "quoted-name", "flag-seed", "bracket-tag"],
  5: ["date-br", "collapse-spaces", "trim-trailing", "swap-pair", "case-to-caso"],
};

export const REGEX_LEVEL_TIP_ITEMS: Readonly<Record<RegexLevel, readonly LevelTipItem[]>> = {
  1: [
    { code: "casar", text: "literais, ., classes [] e atalhos \\d, \\w, \\s" },
    { code: "ler", text: "ponto . vs \\. e classe negada [^…]" },
  ],
  2: [
    { code: "casar", text: "quantificadores ?, +, \\. e âncoras ^/$" },
    { code: "ler", text: "^/$, *, +, ?, alternância | e fronteira \\b / POSIX" },
  ],
  3: [
    { code: "casar", text: "datas, horas, IPv4, logs, notação científica e repetições" },
    { code: "ler", text: "contagem exata {2,3}" },
  ],
  4: [{ code: "extrair", text: "capturar grupo 1 em logs, tempo, aspas, flags e colchetes" }],
  5: [{ code: "trocar", text: "substituir com grupos \\1, \\2, \\3, espaços e sufixos" }],
};

export function familiesForRegexLevel(level: RegexLevel): readonly string[] {
  void level;
  throw new Error("todo");
}

export function familiesBeforeRegexLevel(level: RegexLevel): readonly string[] {
  void level;
  throw new Error("todo");
}

export function familiesUpToRegexLevel(level: RegexLevel): readonly string[] {
  void level;
  throw new Error("todo");
}

export function regexLevelOfFamily(family: string): RegexLevel {
  void family;
  throw new Error("todo");
}

export function isRegexLevel(value: unknown): value is RegexLevel {
  void value;
  return false;
}

export function isRegexSelection(value: unknown): value is RegexSelection {
  void value;
  return false;
}

export function regexSelectionLabel(selection: RegexSelection): string {
  void selection;
  throw new Error("todo");
}

export function generateRegexItemForLevel(
  seed: number,
  index: number,
  dialect: RegexDialect,
  selection: RegexSelection,
): RegexItem {
  void seed;
  void index;
  void dialect;
  void selection;
  void REGEX_FAMILIES;
  throw new Error("todo");
}
