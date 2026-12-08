import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { checkOutput } from "./check-output";
import { evalGdbCommand } from "./format";
import { GDB_OUT_KINDS } from "./out-drill";
import {
  GDB_OUT_DRILL_LEVELS,
  generateOutputItemForLevel,
  kindsForGdbOutLevel,
  kindsUpToGdbOutLevel,
} from "./out-levels";

// T98 AC-2, AC-9: property tests for leveled and Todos GDB Saída generation.

const NUM_RUNS = Number(process.env["FC_NUM_RUNS"] ?? 100);

describe("T98 gdb output level generator properties (AC-2, AC-9)", () => {
  for (const level of GDB_OUT_DRILL_LEVELS) {
    const allowed = new Set(kindsUpToGdbOutLevel(level));
    const own = new Set(kindsForGdbOutLevel(level));

    it(`level ${String(level)} respects kind/degree bounds, accepts canonical output, and is deterministic by seed`, () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: 0x7fffffff }),
          fc.integer({ min: 0, max: 50 }),
          (seed, index) => {
            const item = generateOutputItemForLevel(seed, index, level);
            expect(generateOutputItemForLevel(seed, index, level)).toEqual(item);
            expect(allowed.has(item.kind)).toBe(true);
            expect(item.kc).toBe(`gdb.out.${item.kind}`);
            if (level === 1) {
              expect(item.level).toBe(1);
            } else if (level === 6) {
              expect([2, 3]).toContain(item.level);
            } else if (own.has(item.kind)) {
              expect(item.level).toBe(1);
            } else {
              expect([1, 2]).toContain(item.level);
            }
            const evaluated = evalGdbCommand(item.command, item.state);
            expect(evaluated.ok).toBe(true);
            expect(checkOutput(item.canonical, item.canonical, { kind: item.commandKind }).ok).toBe(
              true,
            );
          },
        ),
        { numRuns: NUM_RUNS },
      );
    });
  }

  it("Todos generates valid items across all 9 kinds and 3 degrees deterministically", () => {
    const allKinds = new Set(GDB_OUT_KINDS);
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 0x7fffffff }),
        fc.integer({ min: 0, max: 50 }),
        (seed, index) => {
          const item = generateOutputItemForLevel(seed, index, "all");
          expect(generateOutputItemForLevel(seed, index, "all")).toEqual(item);
          expect(allKinds.has(item.kind)).toBe(true);
          expect([1, 2, 3]).toContain(item.level);
          expect(item.kc).toBe(`gdb.out.${item.kind}`);
          expect(checkOutput(item.canonical, item.canonical, { kind: item.commandKind }).ok).toBe(
            true,
          );
        },
      ),
      { numRuns: NUM_RUNS },
    );
  });
});
