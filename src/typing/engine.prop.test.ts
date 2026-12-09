import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { deleteWord, isFinished, startTyping, typeText } from "./engine";

const alphabet = fc.constantFrom(..."ab_1 (=;.\n");
const text = fc.array(alphabet, { maxLength: 40 }).map((chars) => chars.join(""));

describe("deleteWord properties", () => {
  it("deleteWord result is always a shorter prefix of typed", () => {
    fc.assert(
      fc.property(text, text, (target, keys) => {
        const state = typeText(startTyping(target + "zzzz"), keys, 0);

        const after = deleteWord(state);

        expect(state.typed.startsWith(after.typed)).toBe(true);
        if (state.typed === "" || isFinished(state)) {
          expect(after.typed).toBe(state.typed);
        } else {
          expect(after.typed.length).toBeLessThan(state.typed.length);
        }
        expect(after.keystrokes).toBe(state.keystrokes);
        expect(after.correct).toBe(state.correct);
        expect(after.autoIndents.every((a) => a.to <= after.typed.length)).toBe(true);
      }),
    );
  });

  it("deleteWord repeated empties the text", () => {
    fc.assert(
      fc.property(text, text, (target, keys) => {
        let state = typeText(startTyping(target + "zzzz"), keys, 0);
        if (isFinished(state)) return;

        for (let i = 0; i < 100 && state.typed !== ""; i++) state = deleteWord(state);

        expect(state.typed).toBe("");
      }),
    );
  });
});
