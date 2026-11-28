import type { LessonLike, UnitLike } from "../../learn/curriculum";
import { compile, type MatchMode, type RegexDialect } from "../compile";
import type {
  CasarItem,
  ExtrairItem,
  LerItem,
  RegexItem,
  RegexItemKind,
  TrocarItem,
} from "../types";

export type RegexToken = {
  readonly syntax: string;
  readonly desc: string;
};

export type RegexExampleStep = {
  readonly pattern: string;
  readonly replacement?: string;
  readonly note: string;
};

export type RegexExample = {
  readonly dialect: RegexDialect;
  readonly mode: MatchMode;
  readonly lines: readonly string[];
  readonly steps: readonly RegexExampleStep[];
};

export type RegexLesson = LessonLike & {
  readonly id: string;
  readonly title: string;
  readonly explanation: string;
  readonly dialect: RegexDialect;
  readonly tokens: readonly RegexToken[];
  readonly example: RegexExample;
  readonly exercises: readonly [RegexItem, RegexItem, RegexItem];
  readonly practiceKinds: readonly RegexItemKind[];
  readonly practiceDialect: RegexDialect;
};

export type RegexUnit = UnitLike<RegexLesson> & {
  readonly id: string;
  readonly number: number;
  readonly title: string;
  readonly lessons: readonly RegexLesson[];
};

export function casarEx(
  id: string,
  dialect: RegexDialect,
  mode: MatchMode,
  prompt: string,
  positive: readonly string[],
  negative: readonly string[],
  canonical: string,
  explanation: string,
  otherCanonical?: string,
): CasarItem {
  return {
    id,
    kind: "casar",
    kc: "regex.casar",
    family: id,
    dialect,
    mode,
    prompt,
    positive,
    negative,
    canonical,
    canonicalByDialect:
      dialect === "python"
        ? { python: canonical, ere: otherCanonical ?? canonical }
        : { python: otherCanonical ?? canonical, ere: canonical },
    explanation,
  };
}

export function extrairEx(
  id: string,
  dialect: RegexDialect,
  prompt: string,
  cases: readonly { readonly line: string; readonly expected: string | null }[],
  canonical: string,
  explanation: string,
  otherCanonical?: string,
): ExtrairItem {
  return {
    id,
    kind: "extrair",
    kc: "regex.extrair",
    family: id,
    dialect,
    mode: "search",
    prompt,
    cases,
    canonical,
    canonicalByDialect:
      dialect === "python"
        ? { python: canonical, ere: otherCanonical ?? canonical }
        : { python: otherCanonical ?? canonical, ere: canonical },
    explanation,
  };
}

export function trocarEx(
  id: string,
  dialect: RegexDialect,
  prompt: string,
  cases: readonly { readonly before: string; readonly after: string }[],
  canonical: string,
  canonicalReplacement: string,
  explanation: string,
): TrocarItem {
  const pair = { pattern: canonical, replacement: canonicalReplacement };
  return {
    id,
    kind: "trocar",
    kc: "regex.trocar",
    family: id,
    dialect,
    mode: "search",
    prompt,
    cases,
    canonical,
    canonicalReplacement,
    canonicalByDialect: { python: pair, ere: pair },
    explanation,
  };
}

export function lerEx(
  id: string,
  dialect: RegexDialect,
  mode: MatchMode,
  pattern: string,
  lines: readonly string[],
  explanation: string,
): LerItem {
  const compiled = compile(pattern, dialect, mode);
  if (!compiled.ok) throw new Error(`invalid curriculum ler ${id}: ${compiled.error}`);
  const expected = lines.map((l) => compiled.matcher.test(l));
  const indices = expected
    .map((ok, i) => (ok ? String(i + 1) : null))
    .filter((x): x is string => x !== null);
  return {
    id,
    kind: "ler",
    kc: "regex.ler",
    family: id,
    dialect,
    mode,
    prompt: "Marque todas as linhas em que a expressão casa.",
    pattern,
    lines,
    expected,
    canonical: `linhas ${indices.join(", ")}`,
    explanation,
  };
}
