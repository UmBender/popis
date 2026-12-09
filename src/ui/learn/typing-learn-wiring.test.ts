import { describe, expect, it } from "vitest";
import { SECTIONS } from "../shell/sections";
import { TYPING_TABS } from "../TypingScreen";

describe("typing learn wiring", () => {
  it("typing folder lists Aprender last and hides it on touch screens", () => {
    const folder = SECTIONS.find((f) => f.items.some((i) => i.id === "typing-weak"));
    expect(folder?.items.map((i) => [i.id, i.label, i.touch])).toEqual([
      ["typing", "Código", false],
      ["text", "Texto", true],
      ["typing-weak", "Pontos fracos", false],
      ["notebook", "Notebook", false],
      ["typing-learn", "Aprender", false],
    ]);
  });

  it("typing tabs end with Aprender", () => {
    expect(TYPING_TABS.at(-1)).toEqual({ id: "typing-learn", label: "Aprender" });
  });
});
