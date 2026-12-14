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

  it("generateLesson produces distinct lengths across stages 1, 2, and 3 deterministically", () => {
    const lesson = curriculum("abnt2")[3]!.lessons.find((l) => l.kind === "practice")!;
    const s1a = generateLesson("abnt2", lesson, 42, 1);
    const s1b = generateLesson("abnt2", lesson, 42, 1);
    const s2a = generateLesson("abnt2", lesson, 42, 2);
    const s2b = generateLesson("abnt2", lesson, 42, 2);
    const s3a = generateLesson("abnt2", lesson, 42, 3);
    const s3b = generateLesson("abnt2", lesson, 42, 3);

    expect(s1a).toBe(s1b);
    expect(s2a).toBe(s2b);
    expect(s3a).toBe(s3b);
    expect(s1a.length).toBeGreaterThanOrEqual(65);
    expect(s3a.length).toBeGreaterThanOrEqual(150);
    expect(s2a.length).toBeGreaterThanOrEqual(200);
    expect(s1a.length).toBeLessThan(s3a.length);
    expect(s3a.length).toBeLessThan(s2a.length);
  });
});
