import { describe, expect, it } from "vitest";
import { createRng, deriveSeed } from "../core/rng";
import { generateBurst, generateCodeSnippet } from "../typing/codegen";
import { LANGUAGES } from "../typing/corpus";
import { generateWeakLines } from "../typing/weak-text";
import {
  buildDailyTypingBlock,
  clampDailyTypingMinutes,
  DAILY_TYPING_DEFAULT_MINUTES,
  DAILY_TYPING_ITEMS_PER_MINUTE,
  DAILY_TYPING_KIND_LABELS,
  DAILY_TYPING_KINDS,
  DAILY_TYPING_MAX_MINUTES,
  DAILY_TYPING_MIN_MINUTES,
  DAILY_TYPING_NOTE,
  DAILY_TYPING_WEAK_LINES,
  formatDailyTypingClock,
  formatDailyTypingRow,
  summarizeDailyTyping,
  type DailyTypingItemResult,
} from "./daily-typing";
import type { WeakTarget } from "./weak";

function target(ngram: string): WeakTarget {
  return { ngram, kind: "slow", beforeMedianMs: 300, errorRate: null, symbol: false };
}

const TARGETS = [target("qu"), target("->")];

describe("daily typing block (T33 AC-1)", () => {
  it("constants give a 3 to 15 minute block, 5 by default", () => {
    expect(DAILY_TYPING_MIN_MINUTES).toBe(3);
    expect(DAILY_TYPING_MAX_MINUTES).toBe(15);
    expect(DAILY_TYPING_DEFAULT_MINUTES).toBe(5);
    expect(DAILY_TYPING_ITEMS_PER_MINUTE).toBe(4);
    expect(DAILY_TYPING_WEAK_LINES).toBe(2);
    expect(DAILY_TYPING_KINDS).toEqual(["weak", "burst", "code"]);
    expect(DAILY_TYPING_KIND_LABELS).toEqual({
      weak: "Pontos fracos",
      burst: "Rajada",
      code: "Código gerado",
    });
  });

  it.each([
    [5, 5],
    [3, 3],
    [15, 15],
    [2, 3],
    [0, 3],
    [-4, 3],
    [16, 15],
    [99, 15],
    [4.4, 4],
    [4.5, 5],
    [Number.NaN, 5],
    [Number.POSITIVE_INFINITY, 5],
    [Number.NEGATIVE_INFINITY, 5],
  ])("clampDailyTypingMinutes(%s) returns %s", (value, expected) => {
    expect(clampDailyTypingMinutes(value)).toBe(expected);
  });

  it("block of 5 minutes lasts 300 s and has 4 items per minute", () => {
    const plan = buildDailyTypingBlock({
      seed: 7,
      minutes: 5,
      languages: LANGUAGES,
      weakTargets: TARGETS,
    });
    expect(plan.minutes).toBe(5);
    expect(plan.durationMs).toBe(300_000);
    expect(plan.items).toHaveLength(20);
    expect(plan.items.map((item) => item.index)).toEqual(Array.from({ length: 20 }, (_, i) => i));
  });

  it("block clamps the minutes before sizing itself", () => {
    const short = buildDailyTypingBlock({
      seed: 1,
      minutes: 1,
      languages: LANGUAGES,
      weakTargets: [],
    });
    const long = buildDailyTypingBlock({
      seed: 1,
      minutes: 40,
      languages: LANGUAGES,
      weakTargets: [],
    });
    expect(short.minutes).toBe(3);
    expect(short.durationMs).toBe(180_000);
    expect(short.items).toHaveLength(12);
    expect(long.minutes).toBe(15);
    expect(long.durationMs).toBe(900_000);
    expect(long.items).toHaveLength(60);
  });

  it("block without weak targets skips the weak kind and alternates burst and code", () => {
    const plan = buildDailyTypingBlock({
      seed: 7,
      minutes: 5,
      languages: LANGUAGES,
      weakTargets: [],
    });
    const kinds = plan.items.map((item) => item.kind);
    expect(kinds).not.toContain("weak");
    for (let i = 1; i < kinds.length; i++) expect(kinds[i]).not.toBe(kinds[i - 1]);
  });

  it("block with weak targets rotates the three kinds without repeating one in a row", () => {
    const plan = buildDailyTypingBlock({
      seed: 11,
      minutes: 5,
      languages: LANGUAGES,
      weakTargets: TARGETS,
    });
    const kinds = plan.items.map((item) => item.kind);
    expect(new Set(kinds.slice(0, 3))).toEqual(new Set(["weak", "burst", "code"]));
    for (let i = 3; i < kinds.length; i++) expect(kinds[i]).toBe(kinds[i - 3]);
    for (let i = 1; i < kinds.length; i++) expect(kinds[i]).not.toBe(kinds[i - 1]);
  });

  it("block starts the rotation at an offset drawn from the seed", () => {
    for (let seed = 0; seed < 40; seed++) {
      const withWeak = buildDailyTypingBlock({
        seed,
        minutes: 3,
        languages: LANGUAGES,
        weakTargets: TARGETS,
      });
      const withoutWeak = buildDailyTypingBlock({
        seed,
        minutes: 3,
        languages: LANGUAGES,
        weakTargets: [],
      });
      const three = ["weak", "burst", "code"] as const;
      const two = ["burst", "code"] as const;
      expect(withWeak.items[0]?.kind).toBe(three[createRng(seed).int(0, 2)]);
      expect(withoutWeak.items[0]?.kind).toBe(two[createRng(seed).int(0, 1)]);
    }
  });

  it("block derives each item seed from the block seed and the index", () => {
    const plan = buildDailyTypingBlock({
      seed: 123,
      minutes: 3,
      languages: LANGUAGES,
      weakTargets: TARGETS,
    });
    plan.items.forEach((item, i) => {
      expect(item.seed).toBe(deriveSeed(123, i));
    });
  });

  it("block builds weak items from the weak lines generator and cycles the targets", () => {
    const plan = buildDailyTypingBlock({
      seed: 5,
      minutes: 5,
      languages: LANGUAGES,
      weakTargets: TARGETS,
    });
    const weak = plan.items.filter((item) => item.kind === "weak");
    expect(weak.length).toBeGreaterThanOrEqual(6);
    weak.forEach((item, k) => {
      const ngram = TARGETS[k % TARGETS.length]!.ngram;
      expect(item.ngram).toBe(ngram);
      expect(item.text).toBe(generateWeakLines(ngram, item.seed, 2).join("\n"));
      expect(item.id).toBe(`weak:${ngram}:${String(item.seed)}`);
    });
  });

  it("block builds burst and code items from the T31 generators", () => {
    const languages = ["python"] as const;
    const plan = buildDailyTypingBlock({ seed: 9, minutes: 4, languages, weakTargets: [] });
    for (const item of plan.items) {
      const snippet =
        item.kind === "burst"
          ? generateBurst(item.seed, languages)
          : generateCodeSnippet(item.seed, languages);
      expect(item.id).toBe(snippet.id);
      expect(item.text).toBe(snippet.text);
      expect(item.ngram).toBeNull();
      expect(snippet.language).toBe("python");
    }
  });

  it("block without languages throws a RangeError", () => {
    expect(() =>
      buildDailyTypingBlock({ seed: 1, minutes: 5, languages: [], weakTargets: TARGETS }),
    ).toThrow(RangeError);
  });

  it("block is the same for the same input", () => {
    const input = { seed: 77, minutes: 6, languages: LANGUAGES, weakTargets: TARGETS };
    expect(buildDailyTypingBlock(input)).toEqual(buildDailyTypingBlock({ ...input }));
  });

  it("note explains short sessions without numbers or promises", () => {
    expect(DAILY_TYPING_NOTE).toBe(
      "Sessões curtas e espaçadas parecem render menos na hora, mas fixam mais com o tempo.",
    );
    expect(DAILY_TYPING_NOTE).toMatch(/curtas/);
    expect(DAILY_TYPING_NOTE).toMatch(/parecem render menos/);
    expect(DAILY_TYPING_NOTE).not.toMatch(/\d/);
    expect(DAILY_TYPING_NOTE).not.toMatch(/%|garant|promet|certeza/i);
  });
});

function result(
  kind: DailyTypingItemResult["kind"],
  typeableChars: number,
  keystrokes: number,
  correct: number,
  timeMs: number,
): DailyTypingItemResult {
  return { kind, typeableChars, keystrokes, correct, timeMs };
}

describe("daily typing summary (T33 AC-2)", () => {
  it("summary of no results is empty", () => {
    expect(summarizeDailyTyping([])).toEqual([]);
  });

  it("summary aggregates per kind in weak, burst, code order", () => {
    const summary = summarizeDailyTyping([
      result("code", 100, 110, 100, 30_000),
      result("burst", 50, 50, 50, 10_000),
      result("code", 50, 50, 45, 30_000),
    ]);
    expect(summary).toEqual([
      { kind: "burst", items: 1, wpm: 50 / 5 / (10_000 / 60_000), accuracy: 1 },
      { kind: "code", items: 2, wpm: 150 / 5 / (60_000 / 60_000), accuracy: 145 / 160 },
    ]);
  });

  it("summary lists the weak kind first when present", () => {
    const summary = summarizeDailyTyping([
      result("burst", 25, 25, 25, 6_000),
      result("weak", 60, 64, 60, 12_000),
    ]);
    expect(summary.map((s) => s.kind)).toEqual(["weak", "burst"]);
    expect(summary[0]).toEqual({
      kind: "weak",
      items: 1,
      wpm: 60 / 5 / (12_000 / 60_000),
      accuracy: 60 / 64,
    });
  });

  it("summary gives 0 WPM for zero time and 0 accuracy for zero keystrokes", () => {
    expect(summarizeDailyTyping([result("weak", 10, 0, 0, 0)])).toEqual([
      { kind: "weak", items: 1, wpm: 0, accuracy: 0 },
    ]);
  });

  it.each([
    [
      { kind: "weak", items: 1, wpm: 41.6, accuracy: 0.954 },
      "Pontos fracos: 1 item · 42 WPM · 95% de acerto",
    ],
    [
      { kind: "burst", items: 3, wpm: 60, accuracy: 1 },
      "Rajada: 3 itens · 60 WPM · 100% de acerto",
    ],
    [
      { kind: "code", items: 2, wpm: 0, accuracy: 0 },
      "Código gerado: 2 itens · 0 WPM · 0% de acerto",
    ],
  ] as const)("row %o reads %s", (summary, text) => {
    expect(formatDailyTypingRow(summary)).toBe(text);
  });

  it.each([
    [300_000, "5:00"],
    [299_001, "5:00"],
    [299_000, "4:59"],
    [61_000, "1:01"],
    [59_500, "1:00"],
    [1, "0:01"],
    [0, "0:00"],
    [-5_000, "0:00"],
  ])("clock of %s ms reads %s", (ms, text) => {
    expect(formatDailyTypingClock(ms)).toBe(text);
  });
});
