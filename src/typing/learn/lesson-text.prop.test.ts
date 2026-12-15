import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { LESSON_STAGES, STAGE_LENGTHS, curriculum } from "./curriculum";
import { KEYBOARD_LAYOUTS, fingerFor } from "./layouts";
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

  it("anchor-hold lessons only emit opposite-hand keys and spaces", () => {
    const anchored = allStages().filter(({ lesson }) => lesson.kind === "anchor-hold");
    expect(anchored.length).toBeGreaterThan(0);
    fc.assert(
      fc.property(fc.constantFrom(...anchored), seed, ({ layout, lesson, stage }, s) => {
        const anchor = lesson.anchorKey!;
        const anchorSide = fingerFor(layout, anchor)!.startsWith("left-") ? "left-" : "right-";
        const expectedSide = anchorSide === "left-" ? "right-" : "left-";
        const text = generateLesson(layout, lesson, s, stage);
        expect(text).not.toContain(anchor);
        for (const ch of text) {
          if (ch === " ") continue;
          const finger = fingerFor(layout, ch);
          expect(finger?.startsWith(expectedSide), `${layout} ${lesson.id} char=${ch}`).toBe(true);
        }
      }),
    );
  });

  it("blind-homing-reset alternates reach tokens with home-row resets", () => {
    const resetDrills = allStages().filter(({ lesson }) => lesson.kind === "blind-homing-reset");
    expect(resetDrills.length).toBeGreaterThan(0);
    fc.assert(
      fc.property(fc.constantFrom(...resetDrills), seed, ({ layout, lesson, stage }, s) => {
        const home = new Set(layout === "abnt2" ? [..."fjdkslaç"] : [..."fjdksla;"]);
        const focus = new Set(lesson.focusKeys);
        const tokens = generateLesson(layout, lesson, s, stage).split(" ");
        expect(tokens.length).toBeGreaterThanOrEqual(4);
        for (let i = 0; i < tokens.length; i++) {
          const chars = [...tokens[i]!];
          if (i % 2 === 0) {
            expect(chars.every((ch) => focus.has(ch))).toBe(true);
          } else {
            expect(chars.every((ch) => home.has(ch))).toBe(true);
          }
        }
      }),
    );
  });

  it("opposite-shift lessons cover both left-hand and right-hand shifted keys", () => {
    const shiftDrills = allStages().filter(({ lesson }) => lesson.kind === "opposite-shift");
    expect(shiftDrills.length).toBeGreaterThan(0);
    fc.assert(
      fc.property(fc.constantFrom(...shiftDrills), seed, ({ layout, lesson, stage }, s) => {
        const text = generateLesson(layout, lesson, s, stage);
        const upper = [...text].filter((ch) => ch !== ch.toLowerCase());
        expect(upper.some((ch) => fingerFor(layout, ch)?.startsWith("left-"))).toBe(true);
        expect(upper.some((ch) => fingerFor(layout, ch)?.startsWith("right-"))).toBe(true);
      }),
    );
  });
});
