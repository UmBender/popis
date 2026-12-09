import { describe, expect, it } from "vitest";
import { wordList } from "../words";
import { curriculum } from "./curriculum";
import { generateLesson } from "./lesson-text";

describe("generateLesson", () => {
  it.each([
    ["abnt2", "pt"],
    ["us", "en"],
  ] as const)("practice on %s after 15 seen letters is made of %s words", (layout, language) => {
    const practice = curriculum(layout)[3]!.lessons.find((l) => l.kind === "practice")!;
    const words = new Set(wordList(language, 1000));
    for (const seed of [1, 2, 3, 42, 2026]) {
      for (const token of generateLesson(layout, practice, seed).split(" "))
        expect(words.has(token), token).toBe(true);
    }
  });

  it("different seeds give different home row lessons", () => {
    const first = curriculum("abnt2")[0]!.lessons[0]!;
    const texts = new Set([1, 2, 3, 4, 5].map((seed) => generateLesson("abnt2", first, seed)));
    expect(texts.size).toBeGreaterThan(1);
  });
});
