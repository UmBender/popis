import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { LESSON_LENGTH, curriculum } from "./curriculum";
import { KEYBOARD_LAYOUTS } from "./layouts";
import { generateLesson } from "./lesson-text";

const allLessons = () =>
  KEYBOARD_LAYOUTS.flatMap((layout) =>
    curriculum(layout).flatMap((unit) => unit.lessons.map((lesson) => ({ layout, lesson }))),
  );
const seed = fc.integer({ min: 0, max: 0xffffffff });

describe("generateLesson properties", () => {
  it("lesson text uses only seen keys and spaces within the length bounds", () => {
    fc.assert(
      fc.property(fc.constantFrom(...allLessons()), seed, ({ layout, lesson }, s) => {
        const text = generateLesson(layout, lesson, s);
        const allowed = new Set([...lesson.keys, " "]);
        expect([...text].every((ch) => allowed.has(ch))).toBe(true);
        expect(text.length).toBeGreaterThanOrEqual(LESSON_LENGTH);
        expect(text.length).toBeLessThanOrEqual(LESSON_LENGTH + 12);
        expect(text).not.toMatch(/^ | $| {2}/);
      }),
    );
  });

  it("new-keys and unit-test lessons contain every focus key", () => {
    const focused = allLessons().filter(({ lesson }) => lesson.kind !== "practice");
    fc.assert(
      fc.property(fc.constantFrom(...focused), seed, ({ layout, lesson }, s) => {
        const text = generateLesson(layout, lesson, s);
        for (const k of lesson.focusKeys) expect(text).toContain(k);
      }),
    );
  });

  it("new-keys lessons give at least half of the non-space chars to the new block", () => {
    const fresh = allLessons().filter(({ lesson }) => lesson.kind === "new-keys");
    fc.assert(
      fc.property(fc.constantFrom(...fresh), seed, ({ layout, lesson }, s) => {
        const chars = [...generateLesson(layout, lesson, s)].filter((ch) => ch !== " ");
        const focus = chars.filter((ch) => lesson.focusKeys.includes(ch));
        expect(focus.length * 2).toBeGreaterThanOrEqual(chars.length);
      }),
    );
  });

  it("the same seed gives the same lesson text", () => {
    fc.assert(
      fc.property(fc.constantFrom(...allLessons()), seed, ({ layout, lesson }, s) => {
        expect(generateLesson(layout, lesson, s)).toBe(generateLesson(layout, lesson, s));
      }),
    );
  });
});
