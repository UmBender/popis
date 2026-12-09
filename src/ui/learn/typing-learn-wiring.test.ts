import { describe, expect, it } from "vitest";
import { folderOf, itemById } from "../shell/sections";
import { TYPING_TABS } from "../TypingScreen";

describe("typing learn wiring", () => {
  it("typing folder lists Aprender fourth and hides it on touch screens", () => {
    const folder = folderOf("typing-learn");
    expect(folder.items.map((i) => i.id)).toEqual([
      "typing",
      "text",
      "typing-weak",
      "typing-learn",
    ]);
    expect(itemById("typing-learn").label).toBe("Aprender");
    expect(itemById("typing-learn").touch).toBe(false);
  });

  it("typing tabs end with Aprender", () => {
    expect(TYPING_TABS.at(-1)).toEqual({ id: "typing-learn", label: "Aprender" });
  });
});
