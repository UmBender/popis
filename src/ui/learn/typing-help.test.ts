import { describe, expect, it } from "vitest";
import { fingerLabel, keyCaption, showsKeyboardHelp } from "./typing-help";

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
});
