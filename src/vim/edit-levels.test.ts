import { describe, expect, it } from "vitest";
import { ALL_EDIT_KINDS, generateEditForLevel, type EditKind } from "./drills/edit";
import {
  EDIT_LEVEL_DETAILS,
  EDIT_LEVEL_KINDS,
  EDIT_LEVEL_NAMES,
  EDIT_LEVELS,
  editLevelOfKind,
  editSelectionLabel,
  isEditLevel,
  isEditSelection,
  kindsBeforeEditLevel,
  kindsForEditLevel,
  kindsUpToEditLevel,
  type EditLevel,
} from "./edit-levels";

describe("edit-levels (AC-1, AC-2, AC-3, AC-9)", () => {
  it("defines 7 disjoint levels whose union equals ALL_EDIT_KINDS", () => {
    expect(EDIT_LEVELS).toEqual([1, 2, 3, 4, 5, 6, 7]);
    const seen = new Set<string>();
    for (const level of EDIT_LEVELS) {
      expect(EDIT_LEVEL_NAMES[level].length).toBeGreaterThan(0);
      expect(EDIT_LEVEL_DETAILS[level].length).toBeGreaterThan(0);
      const kinds = kindsForEditLevel(level);
      expect(kinds).toEqual(EDIT_LEVEL_KINDS[level]);
      expect(kinds.length).toBeGreaterThan(0);
      for (const kind of kinds) {
        expect(seen.has(kind)).toBe(false);
        seen.add(kind);
        expect(editLevelOfKind(kind)).toBe(level);
      }
    }
    expect(seen.size).toBe(ALL_EDIT_KINDS.length);
    expect(seen).toEqual(new Set(ALL_EDIT_KINDS));

    expect(kindsBeforeEditLevel(1)).toEqual([]);
    expect(kindsUpToEditLevel(1)).toEqual(kindsForEditLevel(1));
    expect(kindsBeforeEditLevel(3)).toEqual([...kindsForEditLevel(1), ...kindsForEditLevel(2)]);
    expect(kindsUpToEditLevel(7)).toEqual(
      EDIT_LEVELS.flatMap((level) => [...kindsForEditLevel(level)]),
    );

    expect(isEditLevel(1)).toBe(true);
    expect(isEditLevel(7)).toBe(true);
    expect(isEditLevel(0)).toBe(false);
    expect(isEditLevel(8)).toBe(false);
    expect(isEditLevel("all")).toBe(false);
    expect(isEditSelection(4)).toBe(true);
    expect(isEditSelection("all")).toBe(true);
    expect(isEditSelection("bad")).toBe(false);
    expect(editSelectionLabel(1)).toContain("1");
    expect(editSelectionLabel(1)).toContain(EDIT_LEVEL_NAMES[1]);
    expect(editSelectionLabel("all")).toBe("Todos");
    expect(() => editLevelOfKind("bogus" as EditKind)).toThrow("Unknown edit kind");
  });

  it("generateEditForLevel draws level 1 exclusively, ~50% current level for 2..7, and is deterministic", () => {
    const l1Kinds = new Set(kindsForEditLevel(1));
    for (let i = 0; i < 60; i++) {
      const target = generateEditForLevel(42, i, 1);
      expect(l1Kinds.has(target.kind)).toBe(true);
    }

    for (const level of [2, 3, 4, 5, 6, 7] as readonly EditLevel[]) {
      const own = new Set(kindsForEditLevel(level));
      const prior = new Set(kindsBeforeEditLevel(level));
      let ownCount = 0;
      let priorCount = 0;
      const total = 400;
      for (let i = 0; i < total; i++) {
        const target = generateEditForLevel(100 + level, i, level);
        if (own.has(target.kind)) ownCount++;
        else if (prior.has(target.kind)) priorCount++;
        else throw new Error(`Unexpected kind ${target.kind} for level ${String(level)}`);
      }
      expect(ownCount + priorCount).toBe(total);
      expect(ownCount).toBeGreaterThan(0);
      expect(priorCount).toBeGreaterThan(0);
      const ratio = ownCount / total;
      expect(ratio).toBeGreaterThan(0.35);
      expect(ratio).toBeLessThan(0.65);

      expect(generateEditForLevel(77, 13, level)).toEqual(generateEditForLevel(77, 13, level));
    }
  });

  it("Todos draws uniformly across all 36 kinds", () => {
    const counts = new Map<string, number>();
    for (const kind of ALL_EDIT_KINDS) counts.set(kind, 0);
    const total = 720;
    for (let i = 0; i < total; i++) {
      const target = generateEditForLevel(99, i, "all");
      counts.set(target.kind, (counts.get(target.kind) ?? 0) + 1);
    }
    for (const kind of ALL_EDIT_KINDS) {
      const count = counts.get(kind) ?? 0;
      expect(count).toBeGreaterThanOrEqual(5);
      expect(count).toBeLessThanOrEqual(45);
    }
    expect(generateEditForLevel(99, 5, "all")).toEqual(generateEditForLevel(99, 5, "all"));
  });
});
