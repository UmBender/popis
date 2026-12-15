import { describe, expect, it } from "vitest";
import { fingerLabel, keyCaption, lessonHint, shiftLabel, showsKeyboardHelp } from "./typing-help";
import { startLesson } from "../../typing/learn/lesson-engine";

describe("typing help", () => {
  it("finger labels name the hand and the finger", () => {
    expect(fingerLabel("left-pinky")).toBe("E mínimo");
    expect(fingerLabel("left-ring")).toBe("E anelar");
    expect(fingerLabel("left-middle")).toBe("E médio");
    expect(fingerLabel("left-index")).toBe("E indicador");
    expect(fingerLabel("right-index")).toBe("D indicador");
    expect(fingerLabel("right-middle")).toBe("D médio");
    expect(fingerLabel("right-ring")).toBe("D anelar");
    expect(fingerLabel("right-pinky")).toBe("D mínimo");
    expect(fingerLabel("thumb")).toBe("polegar");
  });

  it("keyboard help hides only in the speed units", () => {
    expect(showsKeyboardHelp("home-row")).toBe(true);
    expect(showsKeyboardHelp("punctuation")).toBe(true);
    expect(showsKeyboardHelp("cp-1")).toBe(false);
    expect(showsKeyboardHelp("cp-2")).toBe(false);
    expect(showsKeyboardHelp("final")).toBe(false);
  });

  it("key caption names the space and keeps other chars", () => {
    expect(keyCaption(" ")).toBe("espaço");
    expect(keyCaption("ç")).toBe("ç");
  });

  it("shiftLabel names left and right shift in Portuguese", () => {
    expect(shiftLabel("ShiftRight")).toBe("Shift direito");
    expect(shiftLabel("ShiftLeft")).toBe("Shift esquerdo");
  });

  it("lessonHint prioritizes constraint error messages over generic expected hint", () => {
    const base = startLesson("jQ");
    expect(lessonHint(base, true)).toBeNull();
    expect(
      lessonHint(
        {
          ...base,
          lastError: "j",
          constraintError: { kind: "anchor-released", anchorKey: "f" },
        },
        true,
      ),
    ).toBe("Segure F enquanto digita");
    expect(
      lessonHint(
        {
          ...base,
          lastError: "Q",
          constraintError: { kind: "same-hand-shift", requiredShift: "ShiftRight" },
        },
        true,
      ),
    ).toBe("Use Shift direito");
    expect(
      lessonHint(
        {
          ...base,
          lastError: "P",
          constraintError: { kind: "same-hand-shift", requiredShift: "ShiftLeft" },
        },
        false,
      ),
    ).toBe("Use Shift esquerdo");
    expect(lessonHint({ ...base, lastError: "k" }, true)).toBe("Esperado: j");
    expect(lessonHint({ ...base, lastError: "k" }, false)).toBe("Tecla errada");
  });
});
