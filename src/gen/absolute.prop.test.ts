import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { MAX_SEED } from "../core/rng";
import { ABSOLUTE_KINDS, absolute, skillOfKind, type AbsoluteKind } from "./absolute";

const seed = fc.integer({ min: 0, max: MAX_SEED });

/** Every integer of the prompts, with the real minus sign of negatives. */
function integers(prompt: string): number[] {
  return [...prompt.matchAll(/−(?=\d)\d+|\d+/g)].map((m) => Number(m[0].replace("−", "-")));
}

function range(from: number, to: number): number[] {
  return Array.from({ length: to - from + 1 }, (_, i) => from + i);
}

const LINE = range(-200, 200);

function within(values: readonly number[], min: number, max: number) {
  for (const v of values) {
    expect(v).toBeGreaterThanOrEqual(min);
    expect(v).toBeLessThanOrEqual(max);
  }
}

/** Checks the bounds of the prompt and returns the answer found by brute force. */
const BRUTE: Record<AbsoluteKind, (prompt: string) => number> = {
  distance: (prompt) => {
    const m = /^\|(−?\d+) − \(?(−?\d+)\)?\|$/.exec(prompt);
    const [a, b] = [1, 2].map((i) => Number((m?.[i] ?? "").replace("−", "-"))) as [number, number];
    within([a, b], -60, 60);
    expect(a).not.toBe(0);
    expect(b).not.toBe(0);
    // Unit steps from the smaller point to the larger one.
    const steps = LINE.filter((x) => x >= Math.min(a, b) && x < Math.max(a, b)).length;
    expect(steps).toBeGreaterThanOrEqual(5);
    return steps;
  },
  solve: (prompt) => {
    const [a, b] = integers(prompt) as [number, number];
    within([a], 1, 60);
    within([b], 1, a - 1);
    const roots = LINE.filter((x) => Math.abs(x - a) === b);
    expect(roots).toHaveLength(2);
    return prompt.endsWith("maior x") ? Math.max(...roots) : Math.min(...roots);
  },
  count: (prompt) => {
    const m = /\|x ([−+]) (\d+)\| ([≤<]) (\d+)$/.exec(prompt);
    const a = Number(m?.[2]) * (m?.[1] === "+" ? -1 : 1);
    const b = Number(m?.[4]);
    within([a], -30, 30);
    expect(a).not.toBe(0);
    within([b], 2, 40);
    return LINE.filter((x) => (m?.[3] === "≤" ? Math.abs(x - a) <= b : Math.abs(x - a) < b)).length;
  },
  "min-sum": (prompt) => {
    const points = integers(prompt);
    expect([3, 4]).toContain(points.length);
    expect(new Set(points).size).toBe(points.length);
    within(points, 1, 30);
    return Math.min(...LINE.map((x) => points.reduce((s, p) => s + Math.abs(x - p), 0)));
  },
  manhattan: (prompt) => {
    const [x1, y1, x2, y2] = integers(prompt) as [number, number, number, number];
    within([x1, y1, x2, y2], -20, 20);
    expect(x1).not.toBe(x2);
    expect(y1).not.toBe(y2);
    // Unit steps along one axis, then along the other.
    const along = (from: number, to: number) =>
      LINE.filter((v) => v >= Math.min(from, to) && v < Math.max(from, to)).length;
    return along(x1, x2) + along(y1, y2);
  },
};

describe("absolute value generator properties", () => {
  it.each(ABSOLUTE_KINDS)(
    "%s answers match brute force within the bounds and are accepted",
    (k) => {
      fc.assert(
        fc.property(seed, (s) => {
          const p = absolute.generate(s, { kinds: [k] });
          expect(p.skill).toBe(skillOfKind(k));
          expect(p.answer).toBe(String(BRUTE[k](p.prompt)));
          expect(absolute.check(p, p.answer)).toBe(true);
        }),
      );
    },
  );

  it("same seed and kinds give the same problem", () => {
    fc.assert(
      fc.property(seed, fc.subarray([...ABSOLUTE_KINDS], { minLength: 1 }), (s, kinds) => {
        expect(absolute.generate(s, { kinds })).toEqual(absolute.generate(s, { kinds }));
      }),
    );
  });
});
