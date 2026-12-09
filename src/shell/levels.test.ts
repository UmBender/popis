import { describe, expect, it } from "vitest";
import { SHELL_DRILL_KINDS, type ShellDrillKind } from "./drill";
import {
  generateShellItemForLevel,
  isShellLevel,
  isShellSelection,
  kindsBeforeShellLevel,
  kindsForShellLevel,
  kindsUpToShellLevel,
  SHELL_LEVELS,
  SHELL_LEVEL_KINDS,
  SHELL_LEVEL_NAMES,
  shellLevelOfKind,
  shellSelectionLabel,
  type ShellLevel,
} from "./levels";

// T99 AC-1, AC-2, AC-9: 5-level partition of SHELL_DRILL_KINDS, weighted 50/50 draw and uniform Todos.

describe("T99 shell command levels (AC-1, AC-2, AC-9)", () => {
  it("partitions all 9 SHELL_DRILL_KINDS across levels 1..5 without gaps or duplicates", () => {
    expect(SHELL_LEVELS).toEqual([1, 2, 3, 4, 5]);
    const expected: Readonly<Record<ShellLevel, readonly ShellDrillKind[]>> = {
      1: ["arquivos", "compilar"],
      2: ["rodar", "comparar"],
      3: ["stress", "limites"],
      4: ["texto"],
      5: ["setup", "scripts"],
    };
    expect(SHELL_LEVEL_KINDS).toEqual(expected);
    expect(SHELL_LEVEL_NAMES).toEqual({
      1: "Arquivos e compilar",
      2: "Rodar e comparar",
      3: "Stress e limites",
      4: "Texto",
      5: "Setup e scripts",
    });

    const flat = SHELL_LEVELS.flatMap((lv) => kindsForShellLevel(lv));
    expect(flat).toHaveLength(9);
    expect(new Set(flat)).toEqual(new Set(SHELL_DRILL_KINDS));
    for (const kind of SHELL_DRILL_KINDS) {
      const lv = shellLevelOfKind(kind);
      expect(kindsForShellLevel(lv)).toContain(kind);
    }
    expect(isShellLevel(1)).toBe(true);
    expect(isShellLevel(5)).toBe(true);
    expect(isShellLevel(0)).toBe(false);
    expect(isShellLevel(6)).toBe(false);
    expect(isShellSelection("all")).toBe(true);
    expect(isShellSelection("bad")).toBe(false);
    expect(shellSelectionLabel(1)).toBe("Nível 1 · Arquivos e compilar");
    expect(shellSelectionLabel("all")).toBe("Todos");
  });

  it("builds cumulative kind lists up to each level", () => {
    expect(kindsBeforeShellLevel(1)).toEqual([]);
    expect(kindsUpToShellLevel(1)).toEqual(kindsForShellLevel(1));
    for (const lv of [2, 3, 4, 5] as const) {
      expect(kindsBeforeShellLevel(lv)).toEqual(kindsUpToShellLevel((lv - 1) as ShellLevel));
      expect(kindsUpToShellLevel(lv)).toEqual([
        ...kindsBeforeShellLevel(lv),
        ...kindsForShellLevel(lv),
      ]);
    }
    expect(new Set(kindsUpToShellLevel(5))).toEqual(new Set(SHELL_DRILL_KINDS));
  });

  it("draws 100% from level 1 and ~50/50 between level N and earlier levels for 2..5", () => {
    const level1Kinds = new Set(kindsForShellLevel(1));
    for (let i = 0; i < 100; i++) {
      const item = generateShellItemForLevel(42, i, 1);
      expect(level1Kinds.has(item.kind)).toBe(true);
      expect(generateShellItemForLevel(42, i, 1)).toEqual(item);
    }

    for (const lv of [2, 3, 4, 5] as const) {
      const own = new Set(kindsForShellLevel(lv));
      const allowed = new Set(kindsUpToShellLevel(lv));
      let ownCount = 0;
      const total = 400;
      for (let i = 0; i < total; i++) {
        const item = generateShellItemForLevel(100 + lv, i, lv);
        expect(allowed.has(item.kind)).toBe(true);
        if (own.has(item.kind)) ownCount += 1;
      }
      const ratio = ownCount / total;
      expect(ratio, `level ${String(lv)} ratio`).toBeGreaterThan(0.38);
      expect(ratio, `level ${String(lv)} ratio`).toBeLessThan(0.62);
    }
  });

  it("draws uniformly across all 9 kinds in Todos", () => {
    const counts = new Map<ShellDrillKind, number>(SHELL_DRILL_KINDS.map((k) => [k, 0]));
    const total = 900;
    for (let i = 0; i < total; i++) {
      const item = generateShellItemForLevel(777, i, "all");
      expect(generateShellItemForLevel(777, i, "all")).toEqual(item);
      counts.set(item.kind, (counts.get(item.kind) ?? 0) + 1);
    }
    for (const kind of SHELL_DRILL_KINDS) {
      const c = counts.get(kind) ?? 0;
      expect(c, `Todos count for ${kind}`).toBeGreaterThan(60);
      expect(c, `Todos count for ${kind}`).toBeLessThan(140);
    }
  });
});
