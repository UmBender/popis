import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { LESSON_STAGES, STAGE_LENGTHS, curriculum } from "./curriculum";
import { KEYBOARD_LAYOUTS } from "./layouts";
import { generateLesson } from "./lesson-text";

const allLessons = () =>
  KEYBOARD_LAYOUTS.flatMap((layout) =>
    curriculum(layout).flatMap((unit) => unit.lessons.map((lesson) => ({ layout, lesson }))),
  );
const allStages = () =>
  allLessons().flatMap(({ layout, lesson }) =>
    LESSON_STAGES.map((stage) => ({ layout, lesson, stage })),
  );
const seed = fc.integer({ min: 0, max: 0xffffffff });

describe("generateLesson properties", () => {
  it("lesson text uses only seen keys and spaces within each stage length bounds", () => {
    fc.assert(
      fc.property(fc.constantFrom(...allStages()), seed, ({ layout, lesson, stage }, s) => {
        const text = generateLesson(layout, lesson, s, stage);
        const target = STAGE_LENGTHS[stage];
        const allowed = new Set([...lesson.keys, " "]);
        expect([...text].every((ch) => allowed.has(ch))).toBe(true);
        expect(text.length).toBeGreaterThanOrEqual(target);
        expect(text.length).toBeLessThanOrEqual(target + 12);
        expect(text).not.toMatch(/^ | $| {2}/);
      }),
    );
  });

  it("new-keys and unit-test lessons contain every focus key in every stage", () => {
    const focused = allStages().filter(({ lesson }) => lesson.kind !== "practice");
    fc.assert(
      fc.property(fc.constantFrom(...focused), seed, ({ layout, lesson, stage }, s) => {
        const text = generateLesson(layout, lesson, s, stage);
        for (const k of lesson.focusKeys) expect(text).toContain(k);
      }),
    );
  });

  it("new-keys lessons give at least half of the non-space chars to the new block in every stage", () => {
    const fresh = allStages().filter(({ lesson }) => lesson.kind === "new-keys");
    fc.assert(
      fc.property(fc.constantFrom(...fresh), seed, ({ layout, lesson, stage }, s) => {
        const chars = [...generateLesson(layout, lesson, s, stage)].filter((ch) => ch !== " ");
        const focus = chars.filter((ch) => lesson.focusKeys.includes(ch));
        expect(focus.length * 2).toBeGreaterThanOrEqual(chars.length);
      }),
    );
  });

  it("the same seed gives the same lesson text for each stage and preserves stage length ordering", () => {
    fc.assert(
      fc.property(fc.constantFrom(...allLessons()), seed, ({ layout, lesson }, s) => {
        const s1 = generateLesson(layout, lesson, s, 1);
        const s2 = generateLesson(layout, lesson, s, 2);
        const s3 = generateLesson(layout, lesson, s, 3);
        expect(s1).toBe(generateLesson(layout, lesson, s, 1));
        expect(s2).toBe(generateLesson(layout, lesson, s, 2));
        expect(s3).toBe(generateLesson(layout, lesson, s, 3));
        expect(s1.length).toBeLessThan(s3.length);
        expect(s3.length).toBeLessThan(s2.length);
      }),
    );
  });
});
