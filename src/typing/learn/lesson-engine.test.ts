import { describe, expect, it } from "vitest";
import { isLessonDone, lessonAccuracy, lessonWpm, pressKey, startLesson } from "./lesson-engine";

describe("lesson engine", () => {
  it("startLesson starts with the cursor at zero and no keystrokes", () => {
    expect(startLesson("fj")).toEqual({
      target: "fj",
      cursor: 0,
      errors: 0,
      keystrokes: 0,
      lastError: null,
      startedAt: null,
      finishedAt: null,
    });
  });

  it("pressKey with the right key advances the cursor and sets startedAt", () => {
    const s = pressKey(startLesson("fj"), "f", 1000);
    expect(s).toMatchObject({
      cursor: 1,
      keystrokes: 1,
      errors: 0,
      startedAt: 1000,
      lastError: null,
    });
  });

  it("pressKey with a wrong key keeps the cursor and counts the error", () => {
    const s = pressKey(startLesson("fj"), "d", 500);
    expect(s).toMatchObject({
      target: "fj",
      cursor: 0,
      errors: 1,
      keystrokes: 1,
      lastError: "d",
      startedAt: 500,
    });
  });

  it("pressKey with the right key after an error clears lastError", () => {
    const s = pressKey(pressKey(startLesson("fj"), "d", 0), "f", 100);
    expect(s).toMatchObject({ cursor: 1, errors: 1, keystrokes: 2, lastError: null, startedAt: 0 });
  });

  it.each(["Backspace", "Shift", "Dead", "Control", "Enter"])("pressKey ignores %s", (key) => {
    const s0 = pressKey(startLesson("fj"), "f", 0);
    expect(pressKey(s0, key, 50)).toBe(s0);
  });

  it("pressKey ignores a non-printable key before the first keystroke", () => {
    const s0 = startLesson("fj");
    expect(pressKey(s0, "Backspace", 10)).toBe(s0);
  });

  it("pressKey on the last char finishes the lesson and later keys are ignored", () => {
    const s = pressKey(pressKey(startLesson("fj"), "f", 0), "j", 600);
    expect(s.finishedAt).toBe(600);
    expect(isLessonDone(s)).toBe(true);
    expect(pressKey(s, "x", 700)).toBe(s);
  });

  it("isLessonDone is false while chars remain", () => {
    expect(isLessonDone(pressKey(startLesson("fj"), "f", 0))).toBe(false);
  });

  it("lessonAccuracy is correct keys over keystrokes and 1 with none", () => {
    expect(lessonAccuracy(startLesson("fj"))).toBe(1);
    let s = startLesson("fjf");
    s = pressKey(s, "f", 0);
    s = pressKey(s, "k", 1);
    s = pressKey(s, "j", 2);
    s = pressKey(s, "f", 3);
    expect(lessonAccuracy(s)).toBe(0.75);
  });

  it("lessonWpm counts five correct chars per word over the elapsed minutes", () => {
    let s = startLesson("asdfjasdfj");
    for (const [i, ch] of [..."asdfjasdfj"].entries()) s = pressKey(s, ch, i === 0 ? 0 : 6000 * i);
    expect(s.finishedAt).toBe(54000);
    expect(lessonWpm(s, 999999)).toBeCloseTo(2 / 0.9);
  });

  it("lessonWpm uses now while the lesson runs and is 0 before it starts", () => {
    expect(lessonWpm(startLesson("fj"), 1000)).toBe(0);
    const s = pressKey(startLesson("fjfjf"), "f", 0);
    expect(lessonWpm(s, 12000)).toBeCloseTo(0.2 / 0.2);
    expect(lessonWpm(s, 0)).toBe(0);
  });
});
