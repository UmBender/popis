import { describe, expect, it } from "vitest";
import { AUTO_LEVEL_DRILLS, chooseNextLevel, drillLevelCount, replayElo } from "./elo";
import type { TrainingEvent } from "./event";
import { kcStats } from "./kc";
import type { DrillProgress } from "./progress";
import { buildDailyPlan, recommendAll } from "./recommend";
import { DAY_MS } from "./summary";

const NOW = 1_800_000_000_000;

function makeEvent(
  drill: TrainingEvent["drill"],
  kc: string,
  ok: boolean,
  i: number,
  config = "L1",
): TrainingEvent {
  return {
    at: NOW - (30 - i) * DAY_MS,
    drill,
    config,
    kc,
    ok,
    timeMs: 1500,
    extra: { seed: i + 1, i },
  };
}

function drill(id: string, events: readonly TrainingEvent[]): DrillProgress {
  return {
    id,
    label: id,
    configs: [],
    kcs: kcStats(events),
    kcCurve: [],
    bigrams: [],
    charErrors: [],
  };
}

describe("gdb daily plan (T28 AC-2)", () => {
  it("daily plan draws a weak gdb.session skill as a gdb-session block", () => {
    const events = Array.from({ length: 10 }, (_, i) =>
      makeEvent("gdb.session", "gdb.session.off-by-one", i < 3, i, "session"),
    );
    const plan = buildDailyPlan({
      dueCards: [],
      events,
      elo: replayElo(events, NOW),
      mode: "interleaved",
    });
    const block = plan.blocks.find((b) => b.drill === "gdb-session");
    expect(block).toBeDefined();
    expect(block?.kc).toBe("gdb.session.off-by-one");
    expect(block?.level).toBeNull();
  });

  it("daily plan leaves out a gdb session skill never trained", () => {
    const events = Array.from({ length: 10 }, (_, i) =>
      makeEvent("gdb.cmd", "gdb.cmd.break-cond", i < 3, i, "L5"),
    );
    const plan = buildDailyPlan({
      dueCards: [],
      events,
      elo: replayElo(events, NOW),
      mode: "interleaved",
    });
    expect(plan.blocks.some((b) => b.drill === "gdb-session")).toBe(false);
  });
});

describe("gdb output auto level (T28 AC-3)", () => {
  it("output auto level covers six levels and moves at most one step", () => {
    expect(AUTO_LEVEL_DRILLS).toContain("gdb-output");
    expect(drillLevelCount("gdb-output")).toBe(6);
    const ratings = [600, 800, 1000, 1200, 1400, 1600];
    const next = chooseNextLevel({ currentLevel: 1, userRating: 2400, levelRatings: ratings });
    expect(next).toBe(2);
  });
});

describe("gdb recommendations (T28 AC-4)", () => {
  const cases = [
    ["gdb-commands", "gdb.cmd", "gdb.cmd.break-cond"],
    ["gdb-output", "gdb.out", "gdb.out.print-int"],
    ["gdb-session", "gdb.session", "gdb.session.off-by-one"],
  ] as const;

  for (const [id, drillName, kc] of cases) {
    it(`recommendations for ${id} cite the gdb lesson of a stalled KC`, () => {
      const events = Array.from({ length: 22 }, (_, i) => makeEvent(drillName, kc, i % 2 === 0, i));
      const recs = recommendAll([drill(id, events)], events, NOW, (k) =>
        k === kc ? "gdb-lesson-1" : undefined,
      );
      const stalled = recs[id]?.find((r) => r.kind === "stalled-kc");
      expect(stalled).toBeDefined();
      expect(stalled?.lessonId).toBe("gdb-lesson-1");
      expect(stalled?.message).toMatch(/Aprender/);
    });
  }
});
