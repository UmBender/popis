import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { checkShellCommand } from "./check";
import { SHELL_DRILL_KINDS } from "./drill";
import { generateShellItemForLevel, kindsUpToShellLevel, SHELL_LEVELS } from "./levels";

// T99 AC-2, AC-9: property tests for leveled and Todos Shell Comandos generation.

const NUM_RUNS = Number(process.env["FC_NUM_RUNS"] ?? 100);

describe("T99 shell command level generator properties (AC-2, AC-9)", () => {
  for (const level of SHELL_LEVELS) {
    const allowed = new Set(kindsUpToShellLevel(level));

    it(`level ${String(level)} only emits kinds up to N, accepts canonical answers, and is deterministic by seed`, () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: 0x7fffffff }),
          fc.integer({ min: 0, max: 50 }),
          (seed, index) => {
            const item = generateShellItemForLevel(seed, index, level);
            expect(generateShellItemForLevel(seed, index, level)).toEqual(item);
            expect(allowed.has(item.kind)).toBe(true);
            expect(item.kc).toBe(`shell.${item.kind}`);
            expect(checkShellCommand(item.canonical, item.expected).ok).toBe(true);
          },
        ),
        { numRuns: NUM_RUNS },
      );
    });
  }

  it("Todos generates valid items across all 9 kinds deterministically", () => {
    const allKinds = new Set(SHELL_DRILL_KINDS);
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 0x7fffffff }),
        fc.integer({ min: 0, max: 50 }),
        (seed, index) => {
          const item = generateShellItemForLevel(seed, index, "all");
          expect(generateShellItemForLevel(seed, index, "all")).toEqual(item);
          expect(allKinds.has(item.kind)).toBe(true);
          expect(item.kc).toBe(`shell.${item.kind}`);
          expect(checkShellCommand(item.canonical, item.expected).ok).toBe(true);
        },
      ),
      { numRuns: NUM_RUNS },
    );
  });
});
