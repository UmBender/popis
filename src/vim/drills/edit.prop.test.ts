import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { MAX_SEED } from "../../core/rng";
import { pressEditKey } from "../edit";
import { parseKeys } from "../keys";
import { createState } from "../state";
import {
  kindsBeforeEditLevel,
  kindsForEditLevel,
  kindsUpToEditLevel,
  type EditSelection,
} from "../edit-levels";
import { ALL_EDIT_KINDS, EDIT_KINDS, generateEdit, generateEditForLevel } from "./edit";

// AC-6: for many seeds and every kind, the reference solution applied to the
// before gives exactly the after, and the same seed gives the same edit.

const argsArb = fc.record({
  seed: fc.integer({ min: 0, max: MAX_SEED }),
  index: fc.nat(50),
});

describe.each(EDIT_KINDS)("generateEdit properties: %s", (kind) => {
  it("the reference solution gives the after", () => {
    fc.assert(
      fc.property(argsArb, ({ seed, index }) => {
        const edit = generateEdit(seed, index, [kind]);
        let state = createState(edit.lines, edit.start);
        for (const key of parseKeys(edit.reference)) state = pressEditKey(state, key);
        expect(state.lines).toEqual(edit.after);
        expect(state.mode).toBe("normal");
      }),
    );
  });

  it("the edit respects its limits", () => {
    fc.assert(
      fc.property(argsArb, ({ seed, index }) => {
        const edit = generateEdit(seed, index, [kind]);
        expect(edit.lines.length).toBeLessThanOrEqual(15);
        expect(edit.after.length).toBeLessThanOrEqual(16);
        expect(edit.lines.join("\n")).not.toBe(edit.after.join("\n"));
        // D is one key; an opened line counts the indentation typed by hand.
        expect(edit.referenceKeys).toBeGreaterThanOrEqual(1);
        expect(edit.referenceKeys).toBeLessThanOrEqual(40);
      }),
    );
  });

  it("the same seed gives the same edit", () => {
    fc.assert(
      fc.property(argsArb, ({ seed, index }) => {
        expect(generateEdit(seed, index, [kind])).toEqual(generateEdit(seed, index, [kind]));
      }),
    );
  });
});

const SELECTIONS: readonly EditSelection[] = [1, 2, 3, 4, 5, 6, 7, "all"];

describe.each(SELECTIONS)("generateEditForLevel properties: %s", (selection) => {
  const allowed =
    selection === "all" ? new Set(ALL_EDIT_KINDS) : new Set(kindsUpToEditLevel(selection));

  it("the reference solution gives the after and respects level kinds and limits", () => {
    fc.assert(
      fc.property(argsArb, ({ seed, index }) => {
        const edit = generateEditForLevel(seed, index, selection);
        expect(allowed.has(edit.kind)).toBe(true);
        let state = createState(edit.lines, edit.start);
        for (const key of parseKeys(edit.reference)) state = pressEditKey(state, key);
        expect(state.lines).toEqual(edit.after);
        expect(state.mode).toBe("normal");
        expect(edit.lines.length).toBeLessThanOrEqual(15);
        expect(edit.after.length).toBeLessThanOrEqual(16);
        expect(edit.lines.join("\n")).not.toBe(edit.after.join("\n"));
        expect(edit.referenceKeys).toBeGreaterThanOrEqual(1);
        expect(edit.referenceKeys).toBeLessThanOrEqual(40);
      }),
    );
  });

  it("the same seed gives the same edit", () => {
    fc.assert(
      fc.property(argsArb, ({ seed, index }) => {
        expect(generateEditForLevel(seed, index, selection)).toEqual(
          generateEditForLevel(seed, index, selection),
        );
      }),
    );
  });

  if (typeof selection === "number" && selection >= 2) {
    it("draws about 50% from the current level and the rest from prior levels", () => {
      const own = new Set(kindsForEditLevel(selection));
      const prior = new Set(kindsBeforeEditLevel(selection));
      fc.assert(
        fc.property(fc.integer({ min: 0, max: MAX_SEED }), (seed) => {
          let ownCount = 0;
          let priorCount = 0;
          const total = 200;
          for (let i = 0; i < total; i++) {
            const edit = generateEditForLevel(seed, i, selection);
            if (own.has(edit.kind)) ownCount++;
            else if (prior.has(edit.kind)) priorCount++;
          }
          expect(ownCount + priorCount).toBe(total);
          expect(ownCount / total).toBeGreaterThanOrEqual(0.32);
          expect(ownCount / total).toBeLessThanOrEqual(0.68);
        }),
        { numRuns: 20 },
      );
    });
  }
});
