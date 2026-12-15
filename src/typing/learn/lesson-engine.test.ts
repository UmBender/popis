import { describe, expect, it } from "vitest";
import {
  expectedStep,
  isLessonDone,
  lessonAccuracy,
  lessonElapsedMs,
  lessonWpm,
  pressDeadKey,
  pressKey,
  requiredShiftFor,
  startLesson,
  stepKey,
} from "./lesson-engine";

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
      deadPending: false,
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

  it("lessonElapsedMs measures active and finished lesson duration", () => {
    expect(lessonElapsedMs(startLesson("fj"), 5000)).toBe(0);
    const s1 = pressKey(startLesson("fj"), "f", 1000);
    expect(lessonElapsedMs(s1, 3500)).toBe(2500);
    expect(lessonElapsedMs(s1, 500)).toBe(0);
    const s2 = pressKey(s1, "j", 4200);
    expect(lessonElapsedMs(s2, 99999)).toBe(3200);
  });
});

describe("lesson engine dead keys", () => {
  const acute = (state: ReturnType<typeof startLesson>, now = 1000) =>
    pressDeadKey(state, "BracketLeft", false, now);

  it("dead key then composed letter advances the cursor by one char", () => {
    const dead = acute(startLesson("áb"), 500);
    expect(dead).toMatchObject({
      cursor: 0,
      deadPending: true,
      keystrokes: 1,
      errors: 0,
      lastError: null,
      startedAt: 500,
    });
    const letter = pressKey(dead, "á", 900);
    expect(letter).toMatchObject({ cursor: 1, deadPending: false, keystrokes: 2, errors: 0 });
  });

  it("shifted dead keys compose crase and circumflex", () => {
    let s = pressDeadKey(startLesson("àô"), "BracketLeft", true, 1);
    s = pressKey(s, "à", 2);
    s = pressDeadKey(s, "Quote", true, 3);
    s = pressKey(s, "ô", 4);
    expect(s).toMatchObject({ cursor: 2, errors: 0, keystrokes: 4, finishedAt: 4 });
    expect(isLessonDone(s)).toBe(true);
  });

  it("accuracy counts both steps of an accented letter", () => {
    let s = pressDeadKey(startLesson("ãa"), "Quote", false, 1);
    s = pressKey(s, "ã", 2);
    s = pressKey(s, "a", 3);
    expect(lessonAccuracy(s)).toBe(1);
    const wrong = pressKey(startLesson("ã"), "a", 1);
    expect(lessonAccuracy(wrong)).toBe(0);
  });

  it("accuracy of plain keys stays right keys over keystrokes", () => {
    let s = pressKey(startLesson("fj"), "f", 1);
    s = pressKey(s, "k", 2);
    s = pressKey(s, "j", 3);
    expect(lessonAccuracy(s)).toBeCloseTo(2 / 3);
  });

  it("composed letter without the dead key is an error and the cursor stays", () => {
    const s = pressKey(startLesson("á"), "á", 1);
    expect(s).toMatchObject({ cursor: 0, errors: 1, keystrokes: 1, lastError: "á" });
    const plain = pressKey(startLesson("á"), "a", 1);
    expect(plain).toMatchObject({ cursor: 0, errors: 1, lastError: "a", deadPending: false });
  });

  it("wrong dead key is an error that names the accent it types", () => {
    const s = pressDeadKey(startLesson("á"), "Quote", false, 1);
    expect(s).toMatchObject({ cursor: 0, errors: 1, lastError: "~", deadPending: false });
    const crase = pressDeadKey(startLesson("á"), "BracketLeft", true, 1);
    expect(crase).toMatchObject({ errors: 1, lastError: "`", deadPending: false });
  });

  it("unknown dead key is an error recorded as Dead", () => {
    const s = pressDeadKey(startLesson("á"), "Backquote", false, 1);
    expect(s).toMatchObject({ errors: 1, keystrokes: 1, lastError: "Dead", startedAt: 1 });
  });

  it("dead key on a plain char is an error", () => {
    const s = acute(startLesson("a"));
    expect(s).toMatchObject({ cursor: 0, errors: 1, lastError: "´", deadPending: false });
  });

  it("second dead key while one is pending is an error that drops it", () => {
    const s = acute(acute(startLesson("á")));
    expect(s).toMatchObject({ cursor: 0, errors: 1, keystrokes: 2, deadPending: false });
  });

  it("wrong letter after the dead key is an error that drops the pending accent", () => {
    const s = pressKey(acute(startLesson("á")), "é", 2);
    expect(s).toMatchObject({ cursor: 0, errors: 1, lastError: "é", deadPending: false });
    const again = pressKey(acute(s), "á", 3);
    expect(again).toMatchObject({ cursor: 1, errors: 1, keystrokes: 4 });
  });

  it("dead key after the lesson is done changes nothing", () => {
    const done = pressKey(startLesson("a"), "a", 1);
    expect(acute(done, 2)).toBe(done);
  });

  it("expectedStep is the accent, then the composed letter, then the next char", () => {
    const start = startLesson("éx");
    expect(expectedStep(start)).toBe("´");
    const dead = acute(start);
    expect(expectedStep(dead)).toBe("é");
    const letter = pressKey(dead, "é", 2);
    expect(expectedStep(letter)).toBe("x");
    expect(expectedStep(pressKey(letter, "x", 3))).toBe("");
  });

  it("stepKey is the accent, then the plain vowel, then the next char", () => {
    const start = startLesson("âx");
    expect(stepKey(start)).toBe("^");
    const dead = pressDeadKey(start, "Quote", true, 1);
    expect(stepKey(dead)).toBe("a");
    const letter = pressKey(dead, "â", 2);
    expect(stepKey(letter)).toBe("x");
    expect(stepKey(pressKey(letter, "x", 3))).toBe("");
  });
});

describe("lesson engine positioning constraints", () => {
  it("anchor-hold rejects target key when anchor is released and advances when held", () => {
    const s0 = startLesson("jk");
    const rejected = pressKey(s0, "j", 100, {
      layout: "abnt2",
      anchorKey: "f",
      heldKeys: new Set(),
    });
    expect(rejected).toMatchObject({
      cursor: 0,
      errors: 1,
      keystrokes: 1,
      lastError: "j",
      startedAt: 100,
      constraintError: { kind: "anchor-released", anchorKey: "f" },
    });

    const accepted = pressKey(rejected, "j", 200, {
      layout: "abnt2",
      anchorKey: "f",
      heldKeys: new Set(["f"]),
    });
    expect(accepted).toMatchObject({
      cursor: 1,
      errors: 1,
      keystrokes: 2,
      lastError: null,
    });
    expect(accepted.constraintError).toBeUndefined();

    const omittedHeld = pressKey(s0, "j", 100, { layout: "abnt2", anchorKey: "f" });
    expect(omittedHeld.constraintError).toEqual({ kind: "anchor-released", anchorKey: "f" });
  });

  it("anchor-hold ignores pressing the anchor key itself", () => {
    const s0 = startLesson("jk");
    const same = pressKey(s0, "f", 100, {
      layout: "abnt2",
      anchorKey: "f",
      heldKeys: new Set(["f"]),
    });
    expect(same).toBe(s0);
  });

  it("opposite-shift rejects same-hand shift and accepts opposite-hand shift", () => {
    const s0 = startLesson("QPa");
    const wrongLeft = pressKey(s0, "Q", 100, {
      layout: "abnt2",
      oppositeShift: true,
      activeShifts: new Set(["ShiftLeft"]),
    });
    expect(wrongLeft).toMatchObject({
      cursor: 0,
      errors: 1,
      keystrokes: 1,
      lastError: "Q",
      constraintError: { kind: "same-hand-shift", requiredShift: "ShiftRight" },
    });

    const okRight = pressKey(wrongLeft, "Q", 200, {
      layout: "abnt2",
      oppositeShift: true,
      activeShifts: new Set(["ShiftRight"]),
    });
    expect(okRight).toMatchObject({ cursor: 1, errors: 1, keystrokes: 2, lastError: null });
    expect(okRight.constraintError).toBeUndefined();

    const wrongRight = pressKey(okRight, "P", 300, {
      layout: "abnt2",
      oppositeShift: true,
      activeShifts: new Set(["ShiftRight"]),
    });
    expect(wrongRight).toMatchObject({
      cursor: 1,
      errors: 2,
      constraintError: { kind: "same-hand-shift", requiredShift: "ShiftLeft" },
    });

    const okLeft = pressKey(wrongRight, "P", 400, {
      layout: "abnt2",
      oppositeShift: true,
      activeShifts: new Set(["ShiftLeft"]),
    });
    expect(okLeft).toMatchObject({ cursor: 2, errors: 2, lastError: null });
    expect(okLeft.constraintError).toBeUndefined();

    const lower = pressKey(okLeft, "a", 500, {
      layout: "abnt2",
      oppositeShift: true,
      activeShifts: new Set(),
    });
    expect(lower).toMatchObject({ cursor: 3, errors: 2, finishedAt: 500 });

    const noShifts = pressKey(s0, "Q", 100, { layout: "abnt2", oppositeShift: true });
    expect(noShifts.constraintError).toEqual({
      kind: "same-hand-shift",
      requiredShift: "ShiftRight",
    });

    const bothShifts = pressKey(s0, "Q", 100, {
      layout: "abnt2",
      oppositeShift: true,
      activeShifts: new Set(["ShiftLeft", "ShiftRight"]),
    });
    expect(bothShifts.constraintError).toEqual({
      kind: "same-hand-shift",
      requiredShift: "ShiftRight",
    });
  });

  it("requiredShiftFor returns opposite shift for shifted keys and null for unshifted keys", () => {
    expect(requiredShiftFor("abnt2", "Q")).toBe("ShiftRight");
    expect(requiredShiftFor("abnt2", "P")).toBe("ShiftLeft");
    expect(requiredShiftFor("abnt2", "q")).toBeNull();
    expect(requiredShiftFor("abnt2", " ")).toBeNull();
  });
});
