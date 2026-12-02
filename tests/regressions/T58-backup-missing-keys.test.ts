// Bug: the T22 backup left out `popis.typing-pace` and the results of the
// newer training modules, so export then import lost them; a backup must
// carry every practice key of the profile (T58 AC-6).
import { describe, expect, it } from "vitest";
import { exportData, importData } from "../../src/storage/backup";
import { memoryStore } from "../../src/storage/history";
import { readJson } from "../../src/storage/kv";
import { loadTypingPace } from "../../src/storage/typing-pace";

const NOW = Date.UTC(2026, 10, 27, 12);

const result = (finishedAt: number) => ({
  version: 1,
  durationS: 60,
  seed: 42,
  correct: 7,
  wrong: 1,
  skipped: 2,
  finishedAt,
});

const MODULE_RESULTS: Record<string, unknown> = {
  "popis.gdb-results": [result(NOW - 8000)],
  "popis.gdb-output-results": [result(NOW - 7000)],
  "popis.shell-results": [result(NOW - 6000)],
  "popis.regex-results": [
    {
      version: 1,
      seed: 3,
      correct: 4,
      skipped: 0,
      attempts: 5,
      timeMs: 61_000,
      finishedAt: NOW - 5000,
    },
  ],
  "popis.stl-results": [result(NOW - 4000)],
  "popis.compile-results": [result(NOW - 3000)],
  "popis.wa-results": [
    {
      version: 1,
      seed: 9,
      count: 10,
      correct: 8,
      wrong: 1,
      skipped: 1,
      elapsedMs: 90_000,
      finishedAt: NOW - 2000,
    },
  ],
  "popis.icpc-results": [result(NOW - 1000)],
};

describe("regression T58 backup-missing-keys", () => {
  it("backup round trip keeps the typing target pace", () => {
    const pace = {
      version: 1,
      enabled: true,
      goal: 0.8,
      targets: { "code:python": 87, "text:pt-200": 64 },
    };
    const source = memoryStore({ "popis.typing-pace": JSON.stringify(pace) });
    const target = memoryStore();

    const imported = importData(target, exportData(source, NOW), NOW);

    expect(imported.ok).toBe(true);
    expect(loadTypingPace(target)).toEqual(loadTypingPace(source));
    expect(loadTypingPace(target).targets["code:python"]).toBe(87);
  });

  it("backup round trip keeps results of every training module", () => {
    const source = memoryStore(
      Object.fromEntries(Object.entries(MODULE_RESULTS).map(([k, v]) => [k, JSON.stringify(v)])),
    );
    const target = memoryStore();

    const imported = importData(target, exportData(source, NOW), NOW);

    expect(imported).toEqual({ ok: true, added: Object.keys(MODULE_RESULTS).length });
    for (const [key, value] of Object.entries(MODULE_RESULTS)) {
      expect(readJson(target, key), key).toEqual(value);
    }
  });
});
