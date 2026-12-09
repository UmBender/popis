import { describe, expect, it } from "vitest";
import { CASAR_FAMILIES } from "./drill/casar";
import { EXTRAIR_FAMILIES } from "./drill/extrair";
import { REGEX_FAMILIES } from "./drill/generate";
import { LER_FAMILIES } from "./drill/ler";
import { TROCAR_FAMILIES } from "./drill/trocar";
import {
  familiesBeforeRegexLevel,
  familiesForRegexLevel,
  familiesUpToRegexLevel,
  generateRegexItemForLevel,
  isRegexLevel,
  isRegexSelection,
  REGEX_LEVELS,
  REGEX_LEVEL_FAMILIES,
  REGEX_LEVEL_NAMES,
  regexLevelOfFamily,
  regexSelectionLabel,
  type RegexLevel,
} from "./levels";

// T100 AC-1, AC-2, AC-9: 5-level partition of all 31 regex families, weighted 50/50 draw and uniform Todos.

describe("T100 regex practice levels (AC-1, AC-2, AC-9)", () => {
  it("partitions all 31 regex families across levels 1..5 without gaps or duplicates", () => {
    expect(REGEX_LEVELS).toEqual([1, 2, 3, 4, 5]);
    expect(CASAR_FAMILIES).toHaveLength(14);
    expect(LER_FAMILIES).toHaveLength(7);
    expect(EXTRAIR_FAMILIES).toHaveLength(5);
    expect(TROCAR_FAMILIES).toHaveLength(5);
    expect(REGEX_FAMILIES).toHaveLength(31);

    expect(REGEX_LEVEL_NAMES).toEqual({
      1: "Básico",
      2: "Repetição e âncoras",
      3: "Padrões compostos",
      4: "Extrair grupos",
      5: "Trocar texto",
    });

    const expected: Readonly<Record<RegexLevel, readonly string[]>> = {
      1: [
        "case-header",
        "test-status",
        "diff-line",
        "blank-line",
        "cpp-ident",
        "dot",
        "negated-class",
      ],
      2: [
        "trailing-space",
        "signed-int",
        "decimal",
        "anchors",
        "quantifier",
        "alternation",
        "word-boundary",
      ],
      3: ["date", "time", "ipv4", "judge-log", "sci-num", "repeated-token", "bounds"],
      4: ["case-answer", "time-ms", "quoted-name", "flag-seed", "bracket-tag"],
      5: ["date-br", "collapse-spaces", "trim-trailing", "swap-pair", "case-to-caso"],
    };
    expect(REGEX_LEVEL_FAMILIES).toEqual(expected);

    const flat = REGEX_LEVELS.flatMap((lv) => familiesForRegexLevel(lv));
    expect(flat).toHaveLength(31);
    expect(new Set(flat)).toEqual(new Set(REGEX_FAMILIES));
    for (const family of REGEX_FAMILIES) {
      const lv = regexLevelOfFamily(family);
      expect(familiesForRegexLevel(lv)).toContain(family);
    }
    expect(regexLevelOfFamily("posix-class")).toBe(2);

    expect(isRegexLevel(1)).toBe(true);
    expect(isRegexLevel(5)).toBe(true);
    expect(isRegexLevel(0)).toBe(false);
    expect(isRegexLevel(6)).toBe(false);
    expect(isRegexSelection("all")).toBe(true);
    expect(isRegexSelection("bad")).toBe(false);
    expect(regexSelectionLabel(1)).toBe("Nível 1 · Básico");
    expect(regexSelectionLabel("all")).toBe("Todos");
  });

  it("builds cumulative family lists up to each level", () => {
    expect(familiesBeforeRegexLevel(1)).toEqual([]);
    expect(familiesUpToRegexLevel(1)).toEqual(familiesForRegexLevel(1));
    for (const lv of [2, 3, 4, 5] as const) {
      expect(familiesBeforeRegexLevel(lv)).toEqual(familiesUpToRegexLevel((lv - 1) as RegexLevel));
      expect(familiesUpToRegexLevel(lv)).toEqual([
        ...familiesBeforeRegexLevel(lv),
        ...familiesForRegexLevel(lv),
      ]);
    }
    expect(new Set(familiesUpToRegexLevel(5))).toEqual(new Set(REGEX_FAMILIES));
  });

  it("draws 100% from level 1 and ~50/50 between level N and earlier levels for 2..5", () => {
    const level1 = new Set(familiesForRegexLevel(1));
    for (let i = 0; i < 100; i++) {
      const item = generateRegexItemForLevel(42, i, "python", 1);
      expect(level1.has(item.family)).toBe(true);
      expect(generateRegexItemForLevel(42, i, "python", 1)).toEqual(item);
    }

    for (const lv of [2, 3, 4, 5] as const) {
      const own = new Set(familiesForRegexLevel(lv));
      const allowed = new Set(familiesUpToRegexLevel(lv));
      let ownCount = 0;
      const total = 400;
      for (let i = 0; i < total; i++) {
        const item = generateRegexItemForLevel(100 + lv, i, "python", lv);
        expect(allowed.has(item.family)).toBe(true);
        if (own.has(item.family)) ownCount += 1;
      }
      const ratio = ownCount / total;
      expect(ratio, `level ${String(lv)} ratio`).toBeGreaterThan(0.38);
      expect(ratio, `level ${String(lv)} ratio`).toBeLessThan(0.62);
    }
  });

  it("draws uniformly across all 31 families in Todos", () => {
    const counts = new Map<string, number>(REGEX_FAMILIES.map((f) => [f, 0]));
    const total = 3100;
    for (let i = 0; i < total; i++) {
      const item = generateRegexItemForLevel(777, i, "python", "all");
      expect(generateRegexItemForLevel(777, i, "python", "all")).toEqual(item);
      counts.set(item.family, (counts.get(item.family) ?? 0) + 1);
    }
    for (const family of REGEX_FAMILIES) {
      const c = counts.get(family) ?? 0;
      expect(c, `Todos count for ${family}`).toBeGreaterThan(55);
      expect(c, `Todos count for ${family}`).toBeLessThan(150);
    }
  });
});
