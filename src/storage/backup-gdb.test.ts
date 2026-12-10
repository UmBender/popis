import { describe, expect, it } from "vitest";
import { SESSION_ITEMS } from "../gdb/bugs";
import { GDB_LESSONS } from "../gdb/curriculum";
import { exportData, importData } from "./backup";
import { GDB_KEY } from "./gdb";
import { GDB_LEARN_KEY, loadGdbCompleted } from "./gdb-learn";
import { memoryStore } from "./history";
import { loadReviewCards, recordGdbSessionReview } from "./review";

const NOW = 1_800_000_000_000;

describe("gdb backup (T28 AC-5)", () => {
  it("backup carries gdb lessons, gdb settings and gdb review cards to a new store", () => {
    const source = memoryStore({
      [GDB_LEARN_KEY]: JSON.stringify({ completed: [GDB_LESSONS[0]!.id] }),
      [GDB_KEY]: JSON.stringify({ durationS: 60 }),
    });
    recordGdbSessionReview(source, SESSION_ITEMS[0]!, false, 30_000, NOW);
    const text = exportData(source, NOW);

    const data = (JSON.parse(text) as { data: Record<string, unknown> }).data;
    expect(Object.keys(data)).toEqual(expect.arrayContaining([GDB_LEARN_KEY, GDB_KEY]));

    const target = memoryStore();
    expect(importData(target, text, NOW).ok).toBe(true);
    expect(target.getItem(GDB_LEARN_KEY)).toBe(source.getItem(GDB_LEARN_KEY));
    expect(target.getItem(GDB_KEY)).toBe(source.getItem(GDB_KEY));
    expect(loadReviewCards(target).map((c) => c.kind)).toEqual(["gdb-session"]);
    expect(loadGdbCompleted(target)).toEqual([GDB_LESSONS[0]!.id]);
  });

  it("import adds the completed gdb lessons to the ones already stored", () => {
    const [first, second] = GDB_LESSONS.map((l) => l.id) as [string, string];
    const source = memoryStore({ [GDB_LEARN_KEY]: JSON.stringify({ completed: [second] }) });
    const target = memoryStore({ [GDB_LEARN_KEY]: JSON.stringify({ completed: [first] }) });

    expect(importData(target, exportData(source, NOW), NOW).ok).toBe(true);

    expect(loadGdbCompleted(target)).toEqual([first, second]);
  });
});
