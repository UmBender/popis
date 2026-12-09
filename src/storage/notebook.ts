import type { KeyValueStore } from "./history";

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

/** Stored results, oldest first; missing or corrupt data is no results. */
export function loadNotebookResults(store: KeyValueStore): NotebookResult[] {
  void store;
  throw new Error("todo");
}

/** Appends a result, keeping the latest `MAX_NOTEBOOK_RESULTS`; best effort. */
export function appendNotebookResult(store: KeyValueStore, result: NotebookResult): void {
  void store;
  void result;
  throw new Error("todo");
}

/** Runs, bests and trend of one template. */
export function templateHistory(
  results: readonly NotebookResult[],
  templateId: string,
): TemplateHistory {
  void results;
  void templateId;
  throw new Error("todo");
}
