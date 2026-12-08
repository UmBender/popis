import { isEditSelection, type EditSelection } from "../vim/edit-levels";
import { LEVELS, type Level, type MotionSelection } from "../vim/levels";
import { PREVIEW_MODES, type PreviewMode } from "../vim/preview";
import { ROUND_DURATIONS_S } from "../vim/round";
import type { KeyValueStore } from "./history";

export const VIM_KEY = "popis.vim";
export const VIM_SETTINGS_KEY = "popis.vim-settings";
export const MAX_VIM_RESULTS = 200;

/** Rounds averaged in the summary. */
const RECENT = 10;

export type VimSettings = {
  readonly level: MotionSelection;
  readonly durationS: number;
  readonly preview?: PreviewMode;
};

export const DEFAULT_VIM_SETTINGS: VimSettings = { level: 1, durationS: 60 };

/** One finished round (ADR-T13-1). */
export type VimResult = {
  readonly version: 1;
  /** Missing in results saved by T13; they load as "motion". */
  readonly kind?: "motion";
  readonly level: MotionSelection;
  readonly durationS: number;
  readonly seed: number;
  readonly reached: number;
  readonly skipped: number;
  /** Mean efficiency of the reached targets, 0 to 1. */
  readonly efficiency: number;
  readonly finishedAt: number;
  /** Whether any target in the round used the optimal preview (T21 AC-4). */
  readonly assisted?: boolean;
};

export type VimSummary = { readonly best: number; readonly recentMean: number } | null;

export const VIM_EDIT_SETTINGS_KEY = "popis.vim-edit-settings";

/** Which drill the screen shows, and the options of the edit drill (ADR-T14-1). */
export type VimDrill = "motion" | "edit" | "learn";

export type VimEditSettings = {
  readonly drill: VimDrill;
  readonly durationS: number;
  readonly level: EditSelection;
  readonly preview?: PreviewMode;
};

export const DEFAULT_VIM_EDIT_SETTINGS: VimEditSettings = {
  drill: "motion",
  durationS: 60,
  level: 1,
};

/** One finished edit round, stored in `popis.vim` with `kind: "edit"`. */
export type VimEditResult = {
  readonly version: 1;
  readonly kind: "edit";
  readonly level?: EditSelection;
  readonly durationS: number;
  readonly seed: number;
  readonly reached: number;
  readonly skipped: number;
  /** Mean efficiency of the reached edits; above 1 beats the reference. */
  readonly efficiency: number;
  readonly finishedAt: number;
  /** Whether any target in the round used the optimal preview (T21 AC-4). */
  readonly assisted?: boolean;
};

/** Parsed JSON at `key`, or undefined when missing, unreadable or corrupt. */
function readJson(store: KeyValueStore, key: string): unknown {
  try {
    const raw = store.getItem(key);
    return raw === null ? undefined : (JSON.parse(raw) as unknown);
  } catch {
    return undefined;
  }
}

/** Best effort: a full or blocked store must not break the screen. */
function writeJson(store: KeyValueStore, key: string, value: unknown): void {
  try {
    store.setItem(key, JSON.stringify(value));
  } catch {
    // Nothing to do; the round still shows its results.
  }
}

const isLevel = (value: unknown): value is Level => LEVELS.includes(value as Level);

const isDuration = (value: unknown): value is number =>
  ROUND_DURATIONS_S.includes(value as (typeof ROUND_DURATIONS_S)[number]);

const isPreviewMode = (value: unknown): value is PreviewMode =>
  PREVIEW_MODES.includes(value as PreviewMode);

/** Settings from parsed JSON; an invalid field loads as its default. */
export function parseVimSettings(value: unknown): VimSettings {
  const raw = typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {};
  const preview = isPreviewMode(raw["preview"]) ? raw["preview"] : undefined;
  return {
    level: isLevel(raw["level"]) ? raw["level"] : DEFAULT_VIM_SETTINGS.level,
    durationS: isDuration(raw["durationS"]) ? raw["durationS"] : DEFAULT_VIM_SETTINGS.durationS,
    ...(preview !== undefined ? { preview } : {}),
  };
}

export function loadVimSettings(store: KeyValueStore): VimSettings {
  return parseVimSettings(readJson(store, VIM_SETTINGS_KEY));
}

export function saveVimSettings(store: KeyValueStore, settings: VimSettings): void {
  writeJson(store, VIM_SETTINGS_KEY, settings);
}

const RESULT_NUMBERS = ["durationS", "seed", "reached", "skipped", "efficiency", "finishedAt"];

function hasNumbers(r: Record<string, unknown>): boolean {
  return RESULT_NUMBERS.every((k) => typeof r[k] === "number" && Number.isFinite(r[k]));
}

function isVimResult(value: unknown): value is VimResult {
  if (typeof value !== "object" || value === null) return false;
  const r = value as Record<string, unknown>;
  const kind = r["kind"];
  return (
    r["version"] === 1 &&
    (kind === undefined || kind === "motion") &&
    isLevel(r["level"]) &&
    hasNumbers(r)
  );
}

function isVimEditResult(value: unknown): value is VimEditResult {
  if (typeof value !== "object" || value === null) return false;
  const r = value as Record<string, unknown>;
  const level = r["level"];
  return (
    r["version"] === 1 &&
    r["kind"] === "edit" &&
    (level === undefined || isEditSelection(level)) &&
    hasNumbers(r)
  );
}

/** Every valid result of both drills, in the order they were saved. */
export function loadAllResults(store: KeyValueStore): (VimResult | VimEditResult)[] {
  const value = readJson(store, VIM_KEY);
  if (!Array.isArray(value)) return [];
  return value.filter((r): r is VimResult | VimEditResult => isVimResult(r) || isVimEditResult(r));
}

function appendResult(store: KeyValueStore, result: VimResult | VimEditResult): void {
  const results = [...loadAllResults(store), result];
  writeJson(store, VIM_KEY, results.slice(-MAX_VIM_RESULTS));
}

/** The motion results; those saved by T13 have no `kind` and load as "motion". */
export function loadVimResults(store: KeyValueStore): VimResult[] {
  return loadAllResults(store)
    .filter((r): r is VimResult => r.kind !== "edit")
    .map((r) => ({ ...r, kind: "motion", assisted: r.assisted === true }));
}

export function appendVimResult(store: KeyValueStore, result: VimResult): void {
  appendResult(store, result);
}

export function loadVimEditResults(store: KeyValueStore): VimEditResult[] {
  return loadAllResults(store)
    .filter((r): r is VimEditResult => r.kind === "edit")
    .map((r) => ({ ...r, assisted: r.assisted === true }));
}

export function appendVimEditResult(store: KeyValueStore, result: VimEditResult): void {
  appendResult(store, result);
}

/** Edit settings from parsed JSON; an invalid field loads as its default. */
export function parseVimEditSettings(value: unknown): VimEditSettings {
  const raw = typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {};
  const drill = raw["drill"];
  const preview = isPreviewMode(raw["preview"]) ? raw["preview"] : undefined;
  return {
    drill: drill === "edit" || drill === "motion" || drill === "learn" ? drill : "motion",
    durationS: isDuration(raw["durationS"])
      ? raw["durationS"]
      : DEFAULT_VIM_EDIT_SETTINGS.durationS,
    level: isEditSelection(raw["level"]) ? raw["level"] : DEFAULT_VIM_EDIT_SETTINGS.level,
    ...(preview !== undefined ? { preview } : {}),
  };
}

export function loadVimEditSettings(store: KeyValueStore): VimEditSettings {
  return parseVimEditSettings(readJson(store, VIM_EDIT_SETTINGS_KEY));
}

export function saveVimEditSettings(store: KeyValueStore, settings: VimEditSettings): void {
  writeJson(store, VIM_EDIT_SETTINGS_KEY, settings);
}

function summarizeByLevel<
  T extends {
    readonly level?: unknown;
    readonly durationS: number;
    readonly reached: number;
    readonly assisted?: boolean;
  },
>(results: readonly T[], level: unknown, durationS: number): VimSummary {
  const counts = results
    .filter((r) => r.level === level && r.durationS === durationS && r.assisted !== true)
    .map((r) => r.reached);
  if (counts.length === 0) return null;
  const recent = counts.slice(-RECENT);
  return {
    best: Math.max(...counts),
    recentMean: recent.reduce((a, b) => a + b, 0) / recent.length,
  };
}

function countAssistedByLevel<
  T extends { readonly level?: unknown; readonly durationS: number; readonly assisted?: boolean },
>(results: readonly T[], level: unknown, durationS: number): number {
  return results.filter(
    (r) => r.level === level && r.durationS === durationS && r.assisted === true,
  ).length;
}

/** Best count of edits and mean of the last 10 unassisted edit rounds of a level and duration. */
export function vimEditSummary(
  results: readonly VimEditResult[],
  level: EditSelection,
  durationS: number,
): VimSummary {
  return summarizeByLevel(results, level, durationS);
}

/** Best count of targets and mean of the last 10 unassisted rounds of a level and duration. */
export function vimSummary(
  results: readonly VimResult[],
  level: MotionSelection,
  durationS: number,
): VimSummary {
  return summarizeByLevel(results, level, durationS);
}

/** Auto for someone with no Vim results yet; off for someone who already has results (T21 AC-1). */
export function defaultPreviewMode(store: KeyValueStore): PreviewMode {
  return loadAllResults(store).length === 0 ? "auto" : "off";
}

export function assistedRoundCount(
  results: readonly VimResult[],
  level: MotionSelection,
  durationS: number,
): number {
  return countAssistedByLevel(results, level, durationS);
}

export function assistedEditRoundCount(
  results: readonly VimEditResult[],
  level: EditSelection,
  durationS: number,
): number {
  return countAssistedByLevel(results, level, durationS);
}
