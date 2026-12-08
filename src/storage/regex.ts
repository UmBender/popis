import { REGEX_DIALECTS, type RegexDialect } from "../regex/compile";
import { isRegexSelection, type RegexSelection } from "../regex/levels";
import { readJson, tryWriteJson, type KeyValueStore } from "./kv";

export const REGEX_KEY = "popis.regex";
export const REGEX_RESULTS_KEY = "popis.regex-results";
export const MAX_REGEX_RESULTS = 200;

export type RegexSettings = {
  readonly version: 2;
  readonly dialect: RegexDialect;
  readonly level: RegexSelection;
};

export const DEFAULT_REGEX_SETTINGS: RegexSettings = {
  version: 2,
  dialect: "python",
  level: 1,
};

export type RegexRoundResult = {
  readonly version: 2;
  readonly dialect: RegexDialect;
  readonly level: RegexSelection;
  readonly seed: number;
  readonly correct: number;
  readonly skipped: number;
  readonly attempts: number;
  readonly timeMs: number;
  readonly finishedAt: number;
};

const isDialect = (value: unknown): value is RegexDialect =>
  REGEX_DIALECTS.includes(value as RegexDialect);

/** Regex Prática settings from parsed JSON; invalid or legacy configs fall back to level 1 preserving valid dialect. */
export function parseRegexSettings(value: unknown): RegexSettings {
  const raw = typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {};
  const validV2 = raw["kinds"] === undefined;
  return {
    version: 2,
    dialect: isDialect(raw["dialect"]) ? raw["dialect"] : DEFAULT_REGEX_SETTINGS.dialect,
    level: validV2 && isRegexSelection(raw["level"]) ? raw["level"] : DEFAULT_REGEX_SETTINGS.level,
  };
}

export function loadRegexSettings(store: KeyValueStore): RegexSettings {
  return parseRegexSettings(readJson(store, REGEX_KEY));
}

export function saveRegexSettings(store: KeyValueStore, settings: RegexSettings): void {
  tryWriteJson(store, REGEX_KEY, settings);
}

const RESULT_NUMBERS = ["seed", "correct", "skipped", "attempts", "timeMs", "finishedAt"] as const;

function isRegexRoundResult(value: unknown): value is RegexRoundResult {
  if (typeof value !== "object" || value === null) return false;
  const r = value as Record<string, unknown>;
  return (
    r["version"] === 2 &&
    isDialect(r["dialect"]) &&
    isRegexSelection(r["level"]) &&
    RESULT_NUMBERS.every((k) => typeof r[k] === "number" && Number.isFinite(r[k]))
  );
}

export function loadRegexResults(store: KeyValueStore): RegexRoundResult[] {
  const value = readJson(store, REGEX_RESULTS_KEY);
  if (!Array.isArray(value)) return [];
  return value.filter(isRegexRoundResult);
}

export function appendRegexResult(store: KeyValueStore, result: RegexRoundResult): void {
  const results = [...loadRegexResults(store), result];
  tryWriteJson(store, REGEX_RESULTS_KEY, results.slice(-MAX_REGEX_RESULTS));
}
