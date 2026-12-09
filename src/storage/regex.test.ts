import { describe, expect, it } from "vitest";
import { memoryStore } from "./history";
import {
  appendRegexResult,
  DEFAULT_REGEX_SETTINGS,
  loadRegexResults,
  loadRegexSettings,
  MAX_REGEX_RESULTS,
  parseRegexSettings,
  REGEX_KEY,
  REGEX_RESULTS_KEY,
  saveRegexSettings,
  type RegexRoundResult,
} from "./regex";

// T45 AC-7 & T100 AC-7, AC-8: regex practice settings stored in popis.regex (v2)
// and round results in popis.regex-results (v2).

function sampleResult(seed: number, level: RegexRoundResult["level"] = 1): RegexRoundResult {
  return {
    version: 2,
    dialect: "python",
    level,
    seed,
    correct: 5,
    skipped: 0,
    attempts: 5,
    timeMs: 32_000,
    finishedAt: Date.UTC(2026, 10, 25, 3) + seed,
  };
}

describe("regex storage", () => {
  it("uses popis.regex for settings and defaults to Python re at level 1", () => {
    expect(REGEX_KEY).toBe("popis.regex");
    expect(REGEX_RESULTS_KEY).toBe("popis.regex-results");
    const store = memoryStore();
    expect(loadRegexSettings(store)).toEqual(DEFAULT_REGEX_SETTINGS);
    expect(DEFAULT_REGEX_SETTINGS).toEqual({ version: 2, dialect: "python", level: 1 });
  });

  it("saves and reloads dialect and level (including Todos) in popis.regex", () => {
    const store = memoryStore();
    saveRegexSettings(store, { version: 2, dialect: "ere", level: 4 });
    expect(loadRegexSettings(store)).toEqual({ version: 2, dialect: "ere", level: 4 });
    saveRegexSettings(store, { version: 2, dialect: "python", level: "all" });
    expect(loadRegexSettings(store)).toEqual({ version: 2, dialect: "python", level: "all" });
  });

  it("falls back to defaults on invalid or corrupt settings", () => {
    expect(parseRegexSettings(null)).toEqual(DEFAULT_REGEX_SETTINGS);
    expect(parseRegexSettings({ version: 2, dialect: "pcre", level: 99 })).toEqual(
      DEFAULT_REGEX_SETTINGS,
    );
    expect(parseRegexSettings({ version: 2, dialect: "ere", level: 0 })).toEqual({
      version: 2,
      dialect: "ere",
      level: 1,
    });
  });

  it("migrates legacy kinds config to version 2 level 1 preserving dialect", () => {
    expect(parseRegexSettings({ dialect: "ere", kinds: ["casar", "trocar"] })).toEqual({
      version: 2,
      dialect: "ere",
      level: 1,
    });
    expect(parseRegexSettings({ version: 1, dialect: "python", kinds: ["ler"], level: 4 })).toEqual(
      {
        version: 2,
        dialect: "python",
        level: 1,
      },
    );
  });

  it("persists version 2 results and discards legacy version 1 results", () => {
    const store = memoryStore({
      [REGEX_RESULTS_KEY]: JSON.stringify([
        { bad: true },
        7,
        {
          version: 1,
          dialect: "python",
          seed: 9,
          correct: 5,
          skipped: 0,
          attempts: 5,
          timeMs: 25_000,
          finishedAt: Date.UTC(2026, 10, 25, 3),
        },
        sampleResult(1, "all"),
      ]),
    });
    expect(loadRegexResults(store)).toEqual([sampleResult(1, "all")]);
  });

  it("appends round results, ignores corrupt entries and caps history at MAX_REGEX_RESULTS", () => {
    const store = memoryStore({ [REGEX_RESULTS_KEY]: JSON.stringify([{ bad: true }, 7]) });
    expect(loadRegexResults(store)).toEqual([]);

    const nonArray = memoryStore({ [REGEX_RESULTS_KEY]: JSON.stringify({ nope: true }) });
    expect(loadRegexResults(nonArray)).toEqual([]);

    for (let i = 0; i < MAX_REGEX_RESULTS + 5; i++) {
      appendRegexResult(store, sampleResult(i));
    }
    const loaded = loadRegexResults(store);
    expect(loaded).toHaveLength(MAX_REGEX_RESULTS);
    expect(loaded[0]?.seed).toBe(5);
    expect(loaded[loaded.length - 1]?.seed).toBe(MAX_REGEX_RESULTS + 4);
  });
});
