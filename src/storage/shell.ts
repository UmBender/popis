import { isShellSelection, type ShellSelection } from "../shell/levels";
import { SHELL_DURATIONS_S } from "../shell/round";
import { readJson, tryWriteJson, type KeyValueStore } from "./kv";

export const SHELL_KEY = "popis.shell";
export const SHELL_RESULTS_KEY = "popis.shell-results";
export const MAX_SHELL_RESULTS = 200;

export type ShellSettings = {
  readonly version: 2;
  readonly durationS: number;
  readonly level: ShellSelection;
};

export const DEFAULT_SHELL_SETTINGS: ShellSettings = {
  version: 2,
  durationS: 60,
  level: 1,
};

export type ShellCmdResult = {
  readonly version: 2;
  readonly durationS: number;
  readonly level: ShellSelection;
  readonly seed: number;
  readonly correct: number;
  readonly wrong: number;
  readonly skipped: number;
  readonly finishedAt: number;
};

const isDuration = (value: unknown): value is number =>
  SHELL_DURATIONS_S.includes(value as (typeof SHELL_DURATIONS_S)[number]);

/** Shell Comandos settings from parsed JSON; invalid or legacy configs fall back to level 1 preserving valid durationS. */
export function parseShellSettings(value: unknown): ShellSettings {
  const raw = typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {};
  const validV2 = raw["kinds"] === undefined;
  return {
    version: 2,
    durationS: isDuration(raw["durationS"]) ? raw["durationS"] : DEFAULT_SHELL_SETTINGS.durationS,
    level: validV2 && isShellSelection(raw["level"]) ? raw["level"] : DEFAULT_SHELL_SETTINGS.level,
  };
}

export function loadShellSettings(store: KeyValueStore): ShellSettings {
  return parseShellSettings(readJson(store, SHELL_KEY));
}

export function saveShellSettings(store: KeyValueStore, settings: ShellSettings): void {
  tryWriteJson(store, SHELL_KEY, settings);
}

const RESULT_NUMBERS = ["durationS", "seed", "correct", "wrong", "skipped", "finishedAt"];

function isShellCmdResult(value: unknown): value is ShellCmdResult {
  if (typeof value !== "object" || value === null) return false;
  const r = value as Record<string, unknown>;
  return (
    r["version"] === 2 &&
    isShellSelection(r["level"]) &&
    RESULT_NUMBERS.every((k) => typeof r[k] === "number" && Number.isFinite(r[k]))
  );
}

export function loadShellResults(store: KeyValueStore): ShellCmdResult[] {
  const value = readJson(store, SHELL_RESULTS_KEY);
  if (!Array.isArray(value)) return [];
  return value.filter(isShellCmdResult);
}

export function appendShellResult(store: KeyValueStore, result: ShellCmdResult): void {
  const results = [...loadShellResults(store), result];
  tryWriteJson(store, SHELL_RESULTS_KEY, results.slice(-MAX_SHELL_RESULTS));
}
