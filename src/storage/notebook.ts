import type { KeyValueStore } from "./history";
import { readJson, tryWriteJson } from "./kv";

export const NOTEBOOK_KEY = "popis.notebook";
export const MAX_NOTEBOOK_RESULTS = 200;

/** `templateId` of the result of the "Início de prova" sequence (ADR-T48-1). */
export const CONTEST_START_RESULT_ID = "contest:start";

/** One template typed to the end, all its parts (ADR-T48-1). */
export type NotebookResult = {
  readonly version: 1;
  readonly templateId: string;
  /** Characters per minute. */
  readonly cpm: number;
  readonly accuracy: number;
  readonly errors: number;
  readonly timeMs: number;
  readonly finishedAt: number;
};

export type NotebookTrend = "faster" | "slower" | "steady";

export type TemplateHistory = {
  readonly runs: number;
  readonly bestMs: number | null;
  readonly bestCpm: number | null;
  /** Last run against the mean of the (up to three) runs before it; null with fewer than two runs. */
  readonly trend: NotebookTrend | null;
};

/** A run counts as faster or slower only when it differs from the recent mean by this much. */
const TREND_MARGIN = 0.05;

function isResult(v: unknown): v is NotebookResult {
  if (typeof v !== "object" || v === null) return false;
  const r = v as Record<string, unknown>;
  return (
    r.version === 1 &&
    typeof r.templateId === "string" &&
    ["cpm", "accuracy", "errors", "timeMs", "finishedAt"].every(
      (k) => typeof r[k] === "number" && Number.isFinite(r[k]),
    )
  );
}

/** Stored results, oldest first; missing or corrupt data is no results. */
export function loadNotebookResults(store: KeyValueStore): NotebookResult[] {
  const raw = readJson(store, NOTEBOOK_KEY);
  return Array.isArray(raw) ? (raw as unknown[]).filter(isResult) : [];
}

/** Appends a result, keeping the latest `MAX_NOTEBOOK_RESULTS`; best effort. */
export function appendNotebookResult(store: KeyValueStore, result: NotebookResult): void {
  const all = [...loadNotebookResults(store), result].slice(-MAX_NOTEBOOK_RESULTS);
  tryWriteJson(store, NOTEBOOK_KEY, all);
}

/** Runs, bests and trend of one template. */
export function templateHistory(
  results: readonly NotebookResult[],
  templateId: string,
): TemplateHistory {
  const runs = results.filter((r) => r.templateId === templateId);
  if (runs.length === 0) return { runs: 0, bestMs: null, bestCpm: null, trend: null };
  const last = runs[runs.length - 1] as NotebookResult;
  let trend: NotebookTrend | null = null;
  if (runs.length >= 2) {
    const before = runs.slice(-4, -1);
    const mean = before.reduce((a, r) => a + r.timeMs, 0) / before.length;
    trend =
      last.timeMs < mean * (1 - TREND_MARGIN)
        ? "faster"
        : last.timeMs > mean * (1 + TREND_MARGIN)
          ? "slower"
          : "steady";
  }
  return {
    runs: runs.length,
    bestMs: Math.min(...runs.map((r) => r.timeMs)),
    bestCpm: Math.max(...runs.map((r) => r.cpm)),
    trend,
  };
}
