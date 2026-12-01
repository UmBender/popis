import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { generateBurst, generateCodeSnippet } from "../typing/codegen";
import type { Language } from "../typing/corpus";
import {
  buildDailyTypingBlock,
  DAILY_TYPING_ITEMS_PER_MINUTE,
  DAILY_TYPING_MAX_MINUTES,
  DAILY_TYPING_MIN_MINUTES,
  type DailyTypingInput,
} from "./daily-typing";
import type { WeakTarget } from "./weak";

const NUM_RUNS = Number(process.env["FC_NUM_RUNS"] ?? 100);

const languagesArb = fc.constantFrom<readonly Language[]>(["cpp"], ["python"], ["cpp", "python"]);

const targetArb: fc.Arbitrary<WeakTarget> = fc
  .constantFrom("qu", "th", "->", "::", "ing", "){", "[i]")
  .map((ngram) => ({ ngram, kind: "slow", beforeMedianMs: 250, errorRate: null, symbol: false }));

const inputArb: fc.Arbitrary<DailyTypingInput> = fc.record({
  seed: fc.integer({ min: 0, max: 0xffffffff }),
  minutes: fc.oneof(
    fc.integer({ min: -5, max: 30 }),
    fc.double({ min: -5, max: 30, noNaN: true }),
    fc.constantFrom(Number.NaN, Number.POSITIVE_INFINITY),
  ),
  languages: languagesArb,
  weakTargets: fc.array(targetArb, { minLength: 0, maxLength: 3 }),
});

describe("daily typing block properties (T33 AC-1)", () => {
  it("block lasts 3 to 15 whole minutes with 4 items per minute", () => {
    fc.assert(
      fc.property(inputArb, (input) => {
        const plan = buildDailyTypingBlock(input);
        expect(Number.isInteger(plan.minutes)).toBe(true);
        expect(plan.minutes).toBeGreaterThanOrEqual(DAILY_TYPING_MIN_MINUTES);
        expect(plan.minutes).toBeLessThanOrEqual(DAILY_TYPING_MAX_MINUTES);
        expect(plan.durationMs).toBe(plan.minutes * 60_000);
        expect(plan.items).toHaveLength(plan.minutes * DAILY_TYPING_ITEMS_PER_MINUTE);
      }),
    );
  });

  it("block never repeats a kind in a row and skips weak without targets", () => {
    fc.assert(
      fc.property(inputArb, (input) => {
        const kinds = buildDailyTypingBlock(input).items.map((item) => item.kind);
        for (let i = 1; i < kinds.length; i++) expect(kinds[i]).not.toBe(kinds[i - 1]);
        const expected =
          input.weakTargets.length === 0 ? ["burst", "code"] : ["weak", "burst", "code"];
        expect(new Set(kinds)).toEqual(new Set(expected));
      }),
    );
  });

  it("block items are typeable and match their kind", () => {
    fc.assert(
      fc.property(inputArb, (input) => {
        const ngrams = input.weakTargets.map((t) => t.ngram);
        for (const item of buildDailyTypingBlock(input).items) {
          expect(item.text.length).toBeGreaterThan(0);
          expect(item.text).not.toMatch(/\r|\t/);
          if (item.kind === "weak") {
            expect(ngrams).toContain(item.ngram);
            expect(item.text).toContain(item.ngram);
            expect(item.text.split("\n")).toHaveLength(2);
          } else {
            const snippet =
              item.kind === "burst"
                ? generateBurst(item.seed, input.languages)
                : generateCodeSnippet(item.seed, input.languages);
            expect(input.languages).toContain(snippet.language);
            expect(item.text).toBe(snippet.text);
            expect(item.ngram).toBeNull();
          }
        }
      }),
      // Each run generates up to 120 snippets; fuzz still scales it up.
      { numRuns: Math.min(NUM_RUNS, 2_000) },
    );
  });

  it("block is the same for the same seed", () => {
    fc.assert(
      fc.property(inputArb, (input) => {
        expect(buildDailyTypingBlock(input)).toEqual(buildDailyTypingBlock({ ...input }));
      }),
    );
  });
});
