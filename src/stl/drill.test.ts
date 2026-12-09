import { describe, expect, it } from "vitest";
import {
  generateStlItem,
  isStlLevel,
  isStlSelection,
  modelLevel,
  STL_LEVEL_MODELS,
  STL_LEVELS,
  STL_MODELS,
  type StlModel,
} from "./drill";

// T94 AC-3: STL "all" draws uniformly across all 19 models and sets item.level via modelLevel.

describe("stl selection and modelLevel", () => {
  it("isStlLevel and isStlSelection distinguish levels 1..4 from all", () => {
    for (const lv of STL_LEVELS) {
      expect(isStlLevel(lv)).toBe(true);
      expect(isStlSelection(lv)).toBe(true);
    }
    expect(isStlLevel("all")).toBe(false);
    expect(isStlLevel(0)).toBe(false);
    expect(isStlLevel(5)).toBe(false);
    expect(isStlSelection("all")).toBe(true);
    expect(isStlSelection("other")).toBe(false);
    expect(isStlSelection(0)).toBe(false);
  });

  it("modelLevel maps each of the 19 STL_MODELS to its level", () => {
    for (const lv of STL_LEVELS) {
      for (const model of STL_LEVEL_MODELS[lv]) {
        expect(modelLevel(model)).toBe(lv);
      }
    }
  });

  it("generateStlItem with all draws uniformly across all 19 models and fills item.level", () => {
    const counts = new Map<StlModel, number>(STL_MODELS.map((m) => [m, 0]));
    for (let i = 0; i < 1900; i++) {
      const item = generateStlItem(17, i, "all");
      expect(STL_MODELS).toContain(item.model);
      expect(item.level).toBe(modelLevel(item.model));
      counts.set(item.model, (counts.get(item.model) ?? 0) + 1);
    }
    for (const model of STL_MODELS) {
      expect(counts.get(model) ?? 0, model).toBeGreaterThan(50);
    }
  });
});
