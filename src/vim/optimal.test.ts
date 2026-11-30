import { describe, expect, it } from "vitest";
import { systemClock } from "../core/clock";
import { CORPUS } from "../typing/corpus";
import { generateTarget } from "./drills/target";
import { pressKey } from "./engine";
import { parseKeys } from "./keys";
import type { Level } from "./levels";
import { optimalSolution, recalculateOptimal, type SolverWork } from "./optimal";
import { createState, type Pos, type VimState } from "./state";

// AC-5: the minimum number of keys to reach a target, and a sequence that does.

function start(text: string, from: Pos): VimState {
  return createState(text.split("\n"), from);
}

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

const WORDS = "ab ab ab ab ab ab";

describe("optimalSolution", () => {
  it("optimalSolution needs no keys when the cursor is on the target", () => {
    const s = start("abc", { line: 0, col: 1 });
    expect(optimalSolution(s, { line: 0, col: 1 }, 1)).toEqual({ keys: "", cost: 0 });
  });

  it("optimalSolution counts one key per step with only h j k l", () => {
    const s = start("abc\ndef", { line: 0, col: 0 });
    const target = { line: 1, col: 2 };
    const solution = optimalSolution(s, target, 1);
    expect(solution?.cost).toBe(3);
    expect(replay(s, solution?.keys ?? "", 1)).toEqual(target);
  });

  it("optimalSolution prefers word motions on level 2", () => {
    const s = start(WORDS, { line: 0, col: 0 });
    expect(optimalSolution(s, { line: 0, col: 6 }, 2)?.cost).toBe(2);
    expect(optimalSolution(s, { line: 0, col: 6 }, 1, 8)?.cost).toBe(6);
  });

  it("optimalSolution values a count at 2 keys on level 5", () => {
    const s = start(WORDS, { line: 0, col: 0 });
    const target = { line: 0, col: 12 };
    expect(optimalSolution(s, target, 5)).toEqual({ keys: "4w", cost: 2 });
    expect(optimalSolution(s, target, 4)?.cost).toBe(3);
  });

  it("optimalSolution uses f for a character on the line", () => {
    const s = start("a1 b2 c3 d4", { line: 0, col: 0 });
    expect(optimalSolution(s, { line: 0, col: 7 }, 4)).toEqual({ keys: "f3", cost: 2 });
  });

  it("optimalSolution uses * for the next occurrence of the word", () => {
    const s = start("foo x foo", { line: 0, col: 0 });
    const target = { line: 0, col: 6 };
    expect(optimalSolution(s, target, 7)).toEqual({ keys: "*", cost: 1 });
    expect(optimalSolution(s, target, 6)?.cost).toBe(2);
  });

  it("optimalSolution counts a search as slash, pattern and Enter", () => {
    const lines = [...Array.from({ length: 11 }, () => "aaaaaaaaaaaa"), "aaaaaaaaaQaa"];
    const s = createState(lines, { line: 0, col: 0 });
    const target = { line: 11, col: 9 };
    const solution = optimalSolution(s, target, 7, 3);
    expect(solution?.cost).toBe(3);
    expect(parseKeys(solution?.keys ?? "")).toHaveLength(3);
    expect(replay(s, solution?.keys ?? "", 7)).toEqual(target);
    expect(optimalSolution(s, target, 5, 3)).toBeNull();
  });

  it("optimalSolution returns null when the target needs more keys than allowed", () => {
    const s = start("abcdefghij", { line: 0, col: 0 });
    expect(optimalSolution(s, { line: 0, col: 9 }, 1, 5)).toBeNull();
    expect(optimalSolution(s, { line: 0, col: 9 }, 1, 9)?.cost).toBe(9);
  });

  it("optimalSolution only uses keys the level allows", () => {
    const s = start("foo(bar, baz)\nqux", { line: 0, col: 0 });
    for (const level of [1, 2, 3, 4, 5, 6, 7] as const) {
      const solution = optimalSolution(s, { line: 1, col: 1 }, level, 8);
      expect(solution).not.toBeNull();
      expect(replay(s, solution?.keys ?? "", level)).toEqual({ line: 1, col: 1 });
    }
  });

  it("optimalSolution answers in under 50 ms for a target of a corpus snippet", () => {
    for (const level of [4, 7] as const) {
      for (let index = 0; index < 6; index++) {
        const t = generateTarget(1000 + index, index, level);
        const s = createState(t.lines, t.start);
        const ms = fastest(5, () => optimalSolution(s, t.target, level, t.minimum));
        expect(ms, `${t.snippetId} level ${String(level)}`).toBeLessThan(50);
      }
    }
  });

  it("optimalSolution gives up within 250 ms when a corpus snippet has no solution", () => {
    const snippets = CORPUS.filter((c) => c.text.split("\n").length <= 15).slice(0, 6);
    expect(snippets.length).toBe(6);
    for (const level of [4, 7] as const) {
      for (const snippet of snippets) {
        const lines = snippet.text.split("\n");
        const s = createState(lines, { line: 0, col: 0 });
        const last = lines.length - 1;
        const target = { line: last, col: Math.floor((lines[last] ?? "").length / 2) };
        const ms = fastest(3, () => optimalSolution(s, target, level, 4));
        expect(ms, `${snippet.id} level ${String(level)}`).toBeLessThan(250);
      }
    }
  });
});

describe("recalculateOptimal (T21 AC-2, AC-3)", () => {
  it("recalculateOptimal returns empty solution when cursor is already on target", () => {
    const s = start("abc\ndef", { line: 1, col: 1 });
    expect(recalculateOptimal(s, { line: 1, col: 1 }, 4)).toEqual({ keys: "", cost: 0 });
  });

  it("recalculateOptimal finds a valid optimal path from an off-path state at every level", () => {
    const s = start("int main() {\n  int x = foo(a, b);\n  return x;\n}", { line: 0, col: 0 });
    const target = { line: 1, col: 14 };
    const offPath = pressKey(s, "j", 4).state;
    for (const level of [1, 2, 3, 4, 5, 6, 7] as const) {
      const sol = recalculateOptimal(offPath, target, level);
      expect(sol.cost).toBeGreaterThan(0);
      expect(replay({ ...offPath, pending: [] }, sol.keys, level)).toEqual(target);
    }
  });

  it("recalculateOptimal falls back to a valid level path when target exceeds search bound", () => {
    const lines = Array.from({ length: 12 }, () => "0123456789abcdefghij");
    const s = createState(lines, { line: 0, col: 0 });
    const target = { line: 11, col: 18 };
    for (const level of [1, 5, 6] as const) {
      const sol = recalculateOptimal(s, target, level);
      expect(sol.cost).toBeGreaterThan(0);
      expect(replay(s, sol.keys, level)).toEqual(target);
    }
    // Going back up to line 0 col 10 at level 6 hits gg, to bottom col 10 hits G, and to col 0 at level 3 hits 0.
    const fromBottom = createState(lines, { line: 11, col: 15 });
    const toTop = recalculateOptimal(fromBottom, { line: 0, col: 10 }, 6);
    expect(replay(fromBottom, toTop.keys, 6)).toEqual({ line: 0, col: 10 });
    const toBottomMid = recalculateOptimal(s, { line: 11, col: 10 }, 6);
    expect(replay(s, toBottomMid.keys, 6)).toEqual({ line: 11, col: 10 });
    const toCol0 = recalculateOptimal(
      createState(lines, { line: 0, col: 15 }),
      { line: 11, col: 0 },
      3,
    );
    expect(replay(createState(lines, { line: 0, col: 15 }), toCol0.keys, 3)).toEqual({
      line: 11,
      col: 0,
    });
    const verticalOnly = recalculateOptimal(s, { line: 11, col: 0 }, 1);
    expect(replay(s, verticalOnly.keys, 1)).toEqual({ line: 11, col: 0 });
    // Strips pending keys before recalculating, and handles mid-file line jumps & level-7 direct search.
    const withPending = { ...fromBottom, pending: ["2"] };
    const toMid = recalculateOptimal(withPending, { line: 5, col: 12 }, 6);
    expect(replay(fromBottom, toMid.keys, 6)).toEqual({ line: 5, col: 12 });
    const uniqueLines = Array.from({ length: 12 }, (_, i) =>
      i === 8 ? "0123456789XYabcdefgh" : "0123456789abcdefghij",
    );
    const searchFrom = createState(uniqueLines, { line: 0, col: 0 });
    const searchSol = recalculateOptimal(searchFrom, { line: 8, col: 10 }, 7);
    expect(replay(searchFrom, searchSol.keys, 7)).toEqual({ line: 8, col: 10 });
  });
});

/** The six largest corpus snippets of up to 15 lines, with a target in the middle. */
const WORST = CORPUS.filter((c) => c.text.split("\n").length <= 15)
  .sort((a, b) => b.text.length - a.text.length)
  .slice(0, 6)
  .map(({ id, text }) => {
    const lines = text.split("\n");
    const midLine = Math.floor(lines.length / 2);
    const target = { line: midLine, col: Math.floor((lines[midLine] ?? "").length / 2) };
    return { id, lines, target };
  });

/** The counts measured when the budget was set, plus 10% rounded up (ADR-T66-1). */
const BUDGET: Readonly<Record<string, SolverWork>> = {
  "cpp-dijkstra": { commands: 733, scans: 3 },
  "py-dijkstra": { commands: 273, scans: 3 },
  "cpp-bfs": { commands: 302, scans: 3 },
  "cpp-sieve": { commands: 938, scans: 3 },
  "cpp-fast-io": { commands: 612, scans: 3 },
  "cpp-dsu": { commands: 618, scans: 3 },
};

const noWork = (): SolverWork => ({ commands: 0, scans: 0 });

const TOP: Pos = { line: 0, col: 0 };

/** The work of the full search, with search patterns, up to `maxKeys` keys on level 7. */
function fullSearchWork(lines: readonly string[], target: Pos, maxKeys: number): SolverWork {
  const work = noWork();
  optimalSolution(createState(lines, TOP), target, 7, maxKeys, work);
  return work;
}

describe("solver work budget (T66 AC-2, AC-3)", () => {
  it("recalculateOptimal stays within its work budget on level 7 worst-case corpus snippets", () => {
    expect(WORST.map((w) => w.id)).toEqual(Object.keys(BUDGET));
    for (const { id, lines, target } of WORST) {
      const budget = BUDGET[id] as SolverWork;
      const from = createState(lines, TOP);
      const work = noWork();
      const sol = recalculateOptimal(from, target, 7, undefined, work);
      expect(replay(from, sol.keys, 7)).toEqual(target);
      expect(work.commands, `${id} commands`).toBeGreaterThan(0);
      expect(work.commands, `${id} commands`).toBeLessThanOrEqual(budget.commands);
      expect(work.scans, `${id} scans`).toBeGreaterThan(0);
      expect(work.scans, `${id} scans`).toBeLessThanOrEqual(budget.scans);
    }
  });

  it("recalculateOptimal returns the same keys on level 7 worst-case corpus snippets", () => {
    const keys = WORST.map(
      ({ lines, target }) => recalculateOptimal(createState(lines, TOP), target, 7).keys,
    );
    expect(keys).toEqual(["7G15l", "/><CR>", "/v<CR>", "/us<CR>", "/ng<CR>", "5G24l"]);
  });

  it("the solver's work grows with each key of search depth", () => {
    for (const { id, lines, target } of WORST) {
      const two = fullSearchWork(lines, target, 2);
      const three = fullSearchWork(lines, target, 3);
      const four = fullSearchWork(lines, target, 4);
      expect(three.commands, `${id} commands`).toBeGreaterThan(two.commands);
      expect(four.commands, `${id} commands`).toBeGreaterThan(three.commands);
      expect(three.scans, `${id} scans`).toBeGreaterThan(two.scans);
      expect(four.scans, `${id} scans`).toBeGreaterThan(three.scans);
    }
  });

  it("the work budget rejects the full search with patterns on every worst-case snippet", () => {
    for (const { id, lines, target } of WORST) {
      const budget = BUDGET[id] as SolverWork;
      const work = fullSearchWork(lines, target, 4);
      expect(work.commands, `${id} commands`).toBeGreaterThan(budget.commands);
      expect(work.scans, `${id} scans`).toBeGreaterThan(budget.scans);
    }
  });

  it("the solver counts the same work again when the buffer is already cached", () => {
    for (const { id, lines, target } of WORST) {
      // A new array: nothing of it is cached yet.
      const buffer = [...lines];
      const cold = fullSearchWork(buffer, target, 4);
      const warm = fullSearchWork(buffer, target, 4);
      expect(cold.scans, `${id} scans`).toBeGreaterThan(0);
      expect(warm, id).toEqual(cold);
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
