import { describe, expect, it } from "vitest";
import { systemClock } from "../core/clock";
import { CORPUS } from "../typing/corpus";
import { pressKey } from "./engine";
import { parseKeys } from "./keys";
import type { Level } from "./levels";
import { recalculateOptimal } from "./optimal";
import { createState, type Pos, type VimState } from "./state";

// Wall-clock limits: the result depends on the machine and its load, so only
// `npm run test:timing` runs this file. `check` and `coverage` judge the
// solver by its work budget in optimal.test.ts (ADR-T66-1).

/** Types the keys and returns the final cursor, or null when a key is blocked. */
function replay(state: VimState, keys: string, level: Level): Pos | null {
  let s = state;
  for (const key of parseKeys(keys)) {
    const r = pressKey(s, key, level);
    if (r.blocked !== null) return null;
    s = r.state;
  }
  return s.pending.length === 0 ? s.cursor : null;
}

describe("recalculateOptimal time (T21 AC-2, AC-3)", () => {
  it("recalculateOptimal answers in under 16 ms on level 7 worst-case corpus snippets", () => {
    const snippets = CORPUS.filter((c) => c.text.split("\n").length <= 15);
    // Largest snippets by line count and character count represent the worst case.
    const worst = [...snippets].sort((a, b) => b.text.length - a.text.length).slice(0, 6);
    for (const snippet of worst) {
      const lines = snippet.text.split("\n");
      const midLine = Math.floor(lines.length / 2);
      const from = createState(lines, { line: 0, col: 0 });
      const target = {
        line: midLine,
        col: Math.floor((lines[midLine] ?? "").length / 2),
      };
      const ms = fastest(5, () => {
        const sol = recalculateOptimal(from, target, 7);
        expect(replay(from, sol.keys, 7)).toEqual(target);
      });
      expect(ms, `${snippet.id} level 7`).toBeLessThan(16);
    }
  });
});

/** The time of the fastest of `runs` calls: a busy machine only slows the others. */
function fastest(runs: number, run: () => void): number {
  let best = Infinity;
  for (let i = 0; i < runs; i++) {
    const before = systemClock.now();
    run();
    best = Math.min(best, systemClock.now() - before);
  }
  return best;
}
