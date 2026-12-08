import { createRng, deriveSeed } from "../core/rng";
import type { LevelTipItem } from "../ui/common/LevelPicker";
import type { RegexDialect } from "./compile";
import { generateRegexItemByFamily, REGEX_FAMILIES } from "./drill/generate";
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
  return REGEX_LEVEL_FAMILIES[level];
}

export function familiesBeforeRegexLevel(level: RegexLevel): readonly string[] {
  const out: string[] = [];
  for (const lv of REGEX_LEVELS) {
    if (lv < level) {
      out.push(...REGEX_LEVEL_FAMILIES[lv]);
    }
  }
  return out;
}

export function familiesUpToRegexLevel(level: RegexLevel): readonly string[] {
  const out: string[] = [];
  for (const lv of REGEX_LEVELS) {
    if (lv <= level) {
      out.push(...REGEX_LEVEL_FAMILIES[lv]);
    }
  }
  return out;
}

const FAMILY_TO_LEVEL: ReadonlyMap<string, RegexLevel> = new Map([
  ...REGEX_LEVELS.flatMap((lv) =>
    REGEX_LEVEL_FAMILIES[lv].map((f) => [f, lv] as const),
  ),
  ["posix-class", 2] as const,
]);

export function regexLevelOfFamily(family: string): RegexLevel {
  const level = FAMILY_TO_LEVEL.get(family);
  if (level === undefined) {
    throw new Error(`Unknown regex family: ${family}`);
  }
  return level;
}

export function isRegexLevel(value: unknown): value is RegexLevel {
  return value === 1 || value === 2 || value === 3 || value === 4 || value === 5;
}

export function isRegexSelection(value: unknown): value is RegexSelection {
  return value === "all" || isRegexLevel(value);
}

export function regexSelectionLabel(selection: RegexSelection): string {
  if (selection === "all") return "Todos";
  return `Nível ${String(selection)} · ${REGEX_LEVEL_NAMES[selection]}`;
}

export function generateRegexItemForLevel(
  seed: number,
  index: number,
  dialect: RegexDialect,
  selection: RegexSelection,
): RegexItem {
  const rng = createRng(deriveSeed(deriveSeed(seed, index), 1));
  let family: string;
  if (selection === "all") {
    family = rng.pick(REGEX_FAMILIES);
  } else if (selection === 1) {
    family = rng.pick(REGEX_LEVEL_FAMILIES[1]);
  } else {
    const useCurrent = rng.next() < 0.5;
    const pool = useCurrent
      ? familiesForRegexLevel(selection)
      : familiesBeforeRegexLevel(selection);
    family = rng.pick(pool);
  }
  return generateRegexItemByFamily(seed, index, dialect, family);
}
