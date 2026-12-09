import { describe, expect, it } from "vitest";
import { ACCENTED_CHARS, composition, compositionHint, deadCharFor } from "./accents";

describe("accents", () => {
  it("ACCENTED_CHARS lists the eleven accented vowels of the path", () => {
    expect(ACCENTED_CHARS).toBe("áéíóúàãõâêô");
  });

  it.each([
    ["á", "´", "BracketLeft", false, "a"],
    ["é", "´", "BracketLeft", false, "e"],
    ["í", "´", "BracketLeft", false, "i"],
    ["ó", "´", "BracketLeft", false, "o"],
    ["ú", "´", "BracketLeft", false, "u"],
    ["à", "`", "BracketLeft", true, "a"],
    ["ã", "~", "Quote", false, "a"],
    ["õ", "~", "Quote", false, "o"],
    ["â", "^", "Quote", true, "a"],
    ["ê", "^", "Quote", true, "e"],
    ["ô", "^", "Quote", true, "o"],
  ] as const)("composition on abnt2 of %s is %s then %s", (ch, dead, code, shift, letter) => {
    expect(composition("abnt2", ch)).toEqual({ dead: { char: dead, code, shift }, letter });
  });

  it.each(["a", "ç", " ", "´", "~", "è", "Á"])("composition on abnt2 of %j is null", (ch) => {
    expect(composition("abnt2", ch)).toBeNull();
  });

  it.each([...ACCENTED_CHARS])("composition on us of %s is null", (ch) => {
    expect(composition("us", ch)).toBeNull();
  });

  it.each([
    ["BracketLeft", false, "´"],
    ["BracketLeft", true, "`"],
    ["Quote", false, "~"],
    ["Quote", true, "^"],
    ["Backquote", false, null],
    ["KeyA", true, null],
    ["", false, null],
  ] as const)("deadCharFor %s with shift %s is %s", (code, shift, dead) => {
    expect(deadCharFor(code, shift)).toBe(dead);
  });

  it("compositionHint names the accent then the letter", () => {
    expect(compositionHint("á")).toBe("´ depois a");
    expect(compositionHint("à")).toBe("` depois a");
    expect(compositionHint("õ")).toBe("~ depois o");
    expect(compositionHint("ê")).toBe("^ depois e");
  });

  it("compositionHint is null for a plain char", () => {
    expect(compositionHint("a")).toBeNull();
    expect(compositionHint("ç")).toBeNull();
  });
});
