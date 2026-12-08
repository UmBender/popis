import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { checkCommand } from "./check";
import { GDB_CMD_KINDS } from "./cmd-drill";
import {
  GDB_CMD_LEVELS,
  generateCommandItemForLevel,
  kindsUpToGdbCmdLevel,
} from "./cmd-levels";

// T95 AC-2, AC-9: property tests for leveled and Todos GDB Comandos generation.

const NUM_RUNS = Number(process.env["FC_NUM_RUNS"] ?? 100);

describe("T95 gdb command level generator properties (AC-2, AC-9)", () => {
  for (const level of GDB_CMD_LEVELS) {
    const allowed = new Set(kindsUpToGdbCmdLevel(level));

    it(`level ${String(level)} only emits kinds up to N, accepts canonical answers, and is deterministic by seed`, () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: 0x7fffffff }),
          fc.integer({ min: 0, max: 50 }),
          (seed, index) => {
            const item = generateCommandItemForLevel(seed, index, level);
            expect(generateCommandItemForLevel(seed, index, level)).toEqual(item);
            expect(allowed.has(item.kind)).toBe(true);
            expect(item.kc).toBe(`gdb.cmd.${item.kind}`);
            expect(checkCommand(item.canonical, item.expected, item.context).ok).toBe(true);
          },
        ),
        { numRuns: NUM_RUNS },
      );
    });
  }

  it("Todos generates valid items across all 14 kinds deterministically", () => {
    const allKinds = new Set(GDB_CMD_KINDS);
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 0x7fffffff }),
        fc.integer({ min: 0, max: 50 }),
        (seed, index) => {
          const item = generateCommandItemForLevel(seed, index, "all");
          expect(generateCommandItemForLevel(seed, index, "all")).toEqual(item);
          expect(allKinds.has(item.kind)).toBe(true);
          expect(item.kc).toBe(`gdb.cmd.${item.kind}`);
          expect(checkCommand(item.canonical, item.expected, item.context).ok).toBe(true);
        },
      ),
      { numRuns: NUM_RUNS },
    );
  });
});
