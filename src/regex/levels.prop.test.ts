import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { checkCasar, checkExtrair, checkLer, checkTrocar } from "./check";
import { REGEX_DIALECTS } from "./compile";
import { REGEX_FAMILIES } from "./drill/generate";
import {
  familiesUpToRegexLevel,
  generateRegexItemForLevel,
  REGEX_LEVELS,
  regexLevelOfFamily,
} from "./levels";

// T100 AC-2, AC-9: property tests for leveled and Todos Regex Prática generation across both dialects.

const NUM_RUNS = Number(process.env["FC_NUM_RUNS"] ?? 100);

function expectCanonicalAccepted(item: ReturnType<typeof generateRegexItemForLevel>) {
  if (item.kind === "casar") {
    const res = checkCasar(item.canonical, item);
    expect(res.ok && res.allPassed, `${item.family} in ${item.dialect}`).toBe(true);
  } else if (item.kind === "extrair") {
    const res = checkExtrair(item.canonical, item);
    expect(res.ok && res.allPassed, `${item.family} in ${item.dialect}`).toBe(true);
  } else if (item.kind === "trocar") {
    const res = checkTrocar(item.canonical, item.canonicalReplacement, item);
    expect(res.ok && res.allPassed, `${item.family} in ${item.dialect}`).toBe(true);
  } else {
    expect(checkLer(item.expected, item).allPassed, `${item.family} in ${item.dialect}`).toBe(true);
  }
}

describe("T100 regex practice level generator properties (AC-2, AC-9)", () => {
  for (const level of REGEX_LEVELS) {
    const allowed = new Set(familiesUpToRegexLevel(level));

    for (const dialect of REGEX_DIALECTS) {
      it(`level ${String(level)} in ${dialect} only emits families up to N, accepts canonical answers, and is deterministic`, () => {
        fc.assert(
          fc.property(
            fc.integer({ min: 0, max: 0x7fffffff }),
            fc.integer({ min: 0, max: 50 }),
            (seed, index) => {
              const item = generateRegexItemForLevel(seed, index, dialect, level);
              expect(generateRegexItemForLevel(seed, index, dialect, level)).toEqual(item);
              expect(item.dialect).toBe(dialect);
              expect(item.kc).toBe(`regex.${item.kind}`);
              const lv = regexLevelOfFamily(item.family);
              expect(lv).toBeLessThanOrEqual(level);
              if (item.family !== "posix-class") {
                expect(allowed.has(item.family)).toBe(true);
              }
              expectCanonicalAccepted(item);
            },
          ),
          { numRuns: NUM_RUNS },
        );
      });
    }
  }

  for (const dialect of REGEX_DIALECTS) {
    it(`Todos in ${dialect} emits valid deterministic items across all 31 families`, () => {
      const validFamilies = new Set([...REGEX_FAMILIES, "posix-class"]);
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: 0x7fffffff }),
          fc.integer({ min: 0, max: 50 }),
          (seed, index) => {
            const item = generateRegexItemForLevel(seed, index, dialect, "all");
            expect(generateRegexItemForLevel(seed, index, dialect, "all")).toEqual(item);
            expect(item.dialect).toBe(dialect);
            expect(validFamilies.has(item.family)).toBe(true);
            expect(item.kc).toBe(`regex.${item.kind}`);
            expectCanonicalAccepted(item);
          },
        ),
        { numRuns: NUM_RUNS },
      );
    });
  }
});
