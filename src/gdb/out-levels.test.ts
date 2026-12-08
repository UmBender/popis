import { describe, expect, it } from "vitest";
import { memoryStore } from "../storage/history";
import { GDB_OUT_KINDS, type GdbOutKind } from "./out-drill";
import {
  GDB_OUT_DRILL_LEVELS,
  GDB_OUT_LEVEL_KINDS,
  GDB_OUT_LEVEL_NAMES,
  gdbOutLevelOfKind,
  gdbOutSelectionLabel,
  generateOutputItemForLevel,
  isGdbOutDrillLevel,
  isGdbOutSelection,
  kindsBeforeGdbOutLevel,
  kindsForGdbOutLevel,
  kindsUpToGdbOutLevel,
  type GdbOutDrillLevel,
} from "./out-levels";

// T98 AC-1, AC-2, AC-9: 6-level partition of GDB_OUT_KINDS, weighted 50/50 + internal degrees, and uniform Todos.

describe("T98 gdb output levels (AC-1, AC-2, AC-9)", () => {
  it("partitions all 9 kinds across levels 1..5 and covers all 9 in level 6", () => {
    expect(GDB_OUT_DRILL_LEVELS).toEqual([1, 2, 3, 4, 5, 6]);
    expect(GDB_OUT_LEVEL_KINDS).toEqual({
      1: ["formato", "char"],
      2: ["expressao"],
      3: ["array", "string"],
      4: ["struct", "ponteiro"],
      5: ["sizeof", "memoria"],
      6: GDB_OUT_KINDS,
    });
    expect(GDB_OUT_LEVEL_NAMES).toEqual({
      1: "Formatos",
      2: "Expressões",
      3: "Arrays e strings",
      4: "Structs e ponteiros",
      5: "Memória",
      6: "Avançado",
    });

    const baseLevels: readonly GdbOutDrillLevel[] = [1, 2, 3, 4, 5];
    const flat = baseLevels.flatMap((lv) => kindsForGdbOutLevel(lv));
    expect(flat).toHaveLength(9);
    expect(new Set(flat)).toEqual(new Set(GDB_OUT_KINDS));
    expect(new Set(kindsForGdbOutLevel(6))).toEqual(new Set(GDB_OUT_KINDS));

    for (const kind of GDB_OUT_KINDS) {
      const lv = gdbOutLevelOfKind(kind);
      expect(lv).toBeGreaterThanOrEqual(1);
      expect(lv).toBeLessThanOrEqual(5);
      expect(kindsForGdbOutLevel(lv)).toContain(kind);
    }

    expect(isGdbOutDrillLevel(1)).toBe(true);
    expect(isGdbOutDrillLevel(6)).toBe(true);
    expect(isGdbOutDrillLevel(0)).toBe(false);
    expect(isGdbOutDrillLevel(7)).toBe(false);
    expect(isGdbOutSelection("all")).toBe(true);
    expect(isGdbOutSelection("bad")).toBe(false);
    expect(gdbOutSelectionLabel(1)).toBe("Nível 1 · Formatos");
    expect(gdbOutSelectionLabel(6)).toBe("Nível 6 · Avançado");
    expect(gdbOutSelectionLabel("all")).toBe("Todos");
  });

  it("builds cumulative kind lists up to each level", () => {
    expect(kindsBeforeGdbOutLevel(1)).toEqual([]);
    expect(kindsUpToGdbOutLevel(1)).toEqual(kindsForGdbOutLevel(1));
    for (const lv of [2, 3, 4, 5] as const) {
      expect(kindsBeforeGdbOutLevel(lv)).toEqual(
        kindsUpToGdbOutLevel((lv - 1) as GdbOutDrillLevel),
      );
      expect(kindsUpToGdbOutLevel(lv)).toEqual([
        ...kindsBeforeGdbOutLevel(lv),
        ...kindsForGdbOutLevel(lv),
      ]);
    }
    expect(new Set(kindsBeforeGdbOutLevel(6))).toEqual(new Set(GDB_OUT_KINDS));
    expect(new Set(kindsUpToGdbOutLevel(6))).toEqual(new Set(GDB_OUT_KINDS));
  });

  it("draws level 1 exclusively from level 1 kinds in degree 1", () => {
    const level1Kinds = new Set(kindsForGdbOutLevel(1));
    for (let i = 0; i < 100; i++) {
      const item = generateOutputItemForLevel(42, i, 1);
      expect(level1Kinds.has(item.kind)).toBe(true);
      expect(item.level).toBe(1);
      expect(generateOutputItemForLevel(42, i, 1)).toEqual(item);
    }
  });

  it("draws ~50% from level N in degree 1 and ~50% from 1..N-1 in degrees 1..2", () => {
    for (const lv of [2, 3, 4, 5] as const) {
      const own = new Set(kindsForGdbOutLevel(lv));
      const allowed = new Set(kindsUpToGdbOutLevel(lv));
      let ownCount = 0;
      let prevDeg1 = 0;
      let prevDeg2 = 0;
      const total = 400;
      for (let i = 0; i < total; i++) {
        const item = generateOutputItemForLevel(100 + lv, i, lv);
        expect(allowed.has(item.kind)).toBe(true);
        if (own.has(item.kind)) {
          ownCount += 1;
          expect(item.level).toBe(1);
        } else {
          expect([1, 2]).toContain(item.level);
          if (item.level === 1) prevDeg1 += 1;
          else prevDeg2 += 1;
        }
      }
      const ratio = ownCount / total;
      expect(ratio, `level ${String(lv)} ratio`).toBeGreaterThan(0.38);
      expect(ratio, `level ${String(lv)} ratio`).toBeLessThan(0.62);
      expect(prevDeg1).toBeGreaterThan(0);
      expect(prevDeg2).toBeGreaterThan(0);
    }
  });

  it("draws level 6 across all 9 kinds in degrees 2..3 deterministically", () => {
    const counts = new Map<GdbOutKind, number>(GDB_OUT_KINDS.map((k) => [k, 0]));
    let deg2 = 0;
    let deg3 = 0;
    const total = 540;
    for (let i = 0; i < total; i++) {
      const item = generateOutputItemForLevel(512, i, 6);
      expect(generateOutputItemForLevel(512, i, 6)).toEqual(item);
      expect([2, 3]).toContain(item.level);
      if (item.level === 2) deg2 += 1;
      else deg3 += 1;
      counts.set(item.kind, (counts.get(item.kind) ?? 0) + 1);
    }
    expect(deg2).toBeGreaterThan(200);
    expect(deg3).toBeGreaterThan(200);
    for (const kind of GDB_OUT_KINDS) {
      const c = counts.get(kind) ?? 0;
      expect(c, `level 6 count for ${kind}`).toBeGreaterThan(30);
    }
  });

  it("draws uniformly across all 9 kinds and 3 degrees in Todos and matches across stores", () => {
    const pairCounts = new Map<string, number>();
    const total = 2700;
    for (let i = 0; i < total; i++) {
      const item = generateOutputItemForLevel(777, i, "all");
      expect(generateOutputItemForLevel(777, i, "all")).toEqual(item);
      const key = `${item.kind}|${String(item.level)}`;
      pairCounts.set(key, (pairCounts.get(key) ?? 0) + 1);
    }
    for (const kind of GDB_OUT_KINDS) {
      for (const deg of [1, 2, 3] as const) {
        const c = pairCounts.get(`${kind}|${String(deg)}`) ?? 0;
        expect(c, `Todos count for ${kind} deg ${String(deg)}`).toBeGreaterThan(60);
        expect(c, `Todos count for ${kind} deg ${String(deg)}`).toBeLessThan(145);
      }
    }

    // Two distinct profile stores using the same seed generate identical questions.
    const profileA = memoryStore({ profile: "a" });
    const profileB = memoryStore({ profile: "b" });
    expect(profileA.getItem("profile")).not.toBe(profileB.getItem("profile"));
    const seqA = Array.from({ length: 10 }, (_, idx) =>
      generateOutputItemForLevel(901, idx, "all"),
    );
    const seqB = Array.from({ length: 10 }, (_, idx) =>
      generateOutputItemForLevel(901, idx, "all"),
    );
    expect(seqA).toEqual(seqB);
  });
});
