import { describe, expect, it } from "vitest";
import { memoryStore } from "./history";
import {
  appendNotebookResult,
  loadNotebookResults,
  MAX_NOTEBOOK_RESULTS,
  NOTEBOOK_KEY,
  templateHistory,
  type NotebookResult,
} from "./notebook";

// T48 AC-3c: the history of each template.

function result(timeMs: number, over: Partial<NotebookResult> = {}): NotebookResult {
  return {
    version: 1,
    templateId: "dsa/fenwick-tree.cpp",
    cpm: 18_000 / timeMs,
    accuracy: 0.97,
    errors: 2,
    timeMs,
    finishedAt: 1_000,
    ...over,
  };
}

describe("notebook results store", () => {
  it("results round-trip", () => {
    const store = memoryStore();
    appendNotebookResult(store, result(30_000));
    appendNotebookResult(store, result(25_000, { finishedAt: 2_000 }));
    expect(loadNotebookResults(store).map((r) => r.timeMs)).toEqual([30_000, 25_000]);
  });

  it("an empty store loads as no results", () => {
    expect(loadNotebookResults(memoryStore())).toEqual([]);
  });

  it("corrupt data loads as empty", () => {
    expect(loadNotebookResults(memoryStore({ [NOTEBOOK_KEY]: "{oops" }))).toEqual([]);
    expect(loadNotebookResults(memoryStore({ [NOTEBOOK_KEY]: '{"a":1}' }))).toEqual([]);
  });

  it("malformed entries are dropped and valid ones kept", () => {
    const raw = JSON.stringify([result(1_000), { version: 1, templateId: 3 }, null]);
    expect(loadNotebookResults(memoryStore({ [NOTEBOOK_KEY]: raw }))).toEqual([result(1_000)]);
  });

  it("store keeps only the latest 200 results", () => {
    const store = memoryStore();
    for (let i = 0; i < MAX_NOTEBOOK_RESULTS + 5; i++) {
      appendNotebookResult(store, result(1_000 + i, { finishedAt: i }));
    }
    const loaded = loadNotebookResults(store);
    expect(MAX_NOTEBOOK_RESULTS).toBe(200);
    expect(loaded).toHaveLength(200);
    expect(loaded[0]?.finishedAt).toBe(5);
    expect(loaded.at(-1)?.finishedAt).toBe(204);
  });
});

describe("templateHistory", () => {
  const id = "dsa/fenwick-tree.cpp";

  it("templateHistory of an unseen template is empty", () => {
    expect(templateHistory([], id)).toEqual({
      runs: 0,
      bestMs: null,
      bestCpm: null,
      trend: null,
    });
  });

  it("history reports best time and best CPM of the template only", () => {
    const results = [
      result(30_000),
      result(20_000),
      result(5_000, { templateId: "other.cpp" }),
      result(25_000),
    ];
    const h = templateHistory(results, id);
    expect(h.runs).toBe(3);
    expect(h.bestMs).toBe(20_000);
    expect(h.bestCpm).toBeCloseTo(18_000 / 20_000);
  });

  it("history trend is null with one run", () => {
    expect(templateHistory([result(30_000)], id).trend).toBeNull();
  });

  it("history trend compares the last run with the mean of up to three before it", () => {
    const base = [result(30_000), result(30_000), result(30_000), result(30_000)];
    expect(templateHistory([...base, result(20_000)], id).trend).toBe("faster");
    expect(templateHistory([...base, result(40_000)], id).trend).toBe("slower");
    expect(templateHistory([...base, result(30_500)], id).trend).toBe("steady");
    // Only the three runs before the last one count: the old slow run is ignored.
    expect(
      templateHistory(
        [result(90_000), result(30_000), result(30_000), result(30_000), result(20_000)],
        id,
      ).trend,
    ).toBe("faster");
  });
});
