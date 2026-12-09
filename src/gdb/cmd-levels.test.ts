import { describe, expect, it } from "vitest";
import { GDB_CMD_KINDS, type GdbCmdKind } from "./cmd-drill";
import {
  GDB_CMD_LEVELS,
  GDB_CMD_LEVEL_KINDS,
  GDB_CMD_LEVEL_NAMES,
  gdbCmdLevelOfKind,
  gdbCmdSelectionLabel,
  generateCommandItemForLevel,
  isGdbCmdLevel,
  isGdbCmdSelection,
  kindsBeforeGdbCmdLevel,
  kindsForGdbCmdLevel,
  kindsUpToGdbCmdLevel,
  type GdbCmdLevel,
} from "./cmd-levels";

// T95 AC-1, AC-2, AC-9: 7-level partition of GDB_CMD_KINDS, weighted 50/50 draw and uniform Todos.

describe("T95 gdb command levels (AC-1, AC-2, AC-9)", () => {
  it("partitions all 14 GDB_CMD_KINDS across levels 1..7 without gaps or duplicates", () => {
    expect(GDB_CMD_LEVELS).toEqual([1, 2, 3, 4, 5, 6, 7]);
    const expected: Readonly<Record<GdbCmdLevel, readonly GdbCmdKind[]>> = {
      1: ["iniciar", "break-linha", "break-funcao", "tbreak", "gerir"],
      2: ["andar"],
      3: ["olhar"],
      4: ["pilha"],
      5: ["break-cond", "condition", "ignore"],
      6: ["vigia"],
      7: ["mudar", "crash"],
    };
    expect(GDB_CMD_LEVEL_KINDS).toEqual(expected);
    expect(GDB_CMD_LEVEL_NAMES).toEqual({
      1: "Paradas",
      2: "Andar",
      3: "Olhar",
      4: "Pilha",
      5: "Condições",
      6: "Vigias",
      7: "Estado e crash",
    });

    const flat = GDB_CMD_LEVELS.flatMap((lv) => kindsForGdbCmdLevel(lv));
    expect(flat).toHaveLength(14);
    expect(new Set(flat)).toEqual(new Set(GDB_CMD_KINDS));
    for (const kind of GDB_CMD_KINDS) {
      const lv = gdbCmdLevelOfKind(kind);
      expect(kindsForGdbCmdLevel(lv)).toContain(kind);
    }
    expect(isGdbCmdLevel(1)).toBe(true);
    expect(isGdbCmdLevel(7)).toBe(true);
    expect(isGdbCmdLevel(0)).toBe(false);
    expect(isGdbCmdLevel(8)).toBe(false);
    expect(isGdbCmdSelection("all")).toBe(true);
    expect(isGdbCmdSelection("bad")).toBe(false);
    expect(gdbCmdSelectionLabel(1)).toBe("Nível 1 · Paradas");
    expect(gdbCmdSelectionLabel("all")).toBe("Todos");
  });

  it("builds cumulative kind lists up to each level", () => {
    expect(kindsBeforeGdbCmdLevel(1)).toEqual([]);
    expect(kindsUpToGdbCmdLevel(1)).toEqual(kindsForGdbCmdLevel(1));
    for (const lv of [2, 3, 4, 5, 6, 7] as const) {
      expect(kindsBeforeGdbCmdLevel(lv)).toEqual(kindsUpToGdbCmdLevel((lv - 1) as GdbCmdLevel));
      expect(kindsUpToGdbCmdLevel(lv)).toEqual([
        ...kindsBeforeGdbCmdLevel(lv),
        ...kindsForGdbCmdLevel(lv),
      ]);
    }
    expect(new Set(kindsUpToGdbCmdLevel(7))).toEqual(new Set(GDB_CMD_KINDS));
  });

  it("draws 100% from level 1 and ~50/50 between level N and earlier levels for 2..7", () => {
    const level1Kinds = new Set(kindsForGdbCmdLevel(1));
    for (let i = 0; i < 100; i++) {
      const item = generateCommandItemForLevel(42, i, 1);
      expect(level1Kinds.has(item.kind)).toBe(true);
      expect(generateCommandItemForLevel(42, i, 1)).toEqual(item);
    }

    for (const lv of [2, 3, 4, 5, 6, 7] as const) {
      const own = new Set(kindsForGdbCmdLevel(lv));
      const allowed = new Set(kindsUpToGdbCmdLevel(lv));
      let ownCount = 0;
      const total = 400;
      for (let i = 0; i < total; i++) {
        const item = generateCommandItemForLevel(100 + lv, i, lv);
        expect(allowed.has(item.kind)).toBe(true);
        if (own.has(item.kind)) ownCount += 1;
      }
      const ratio = ownCount / total;
      expect(ratio, `level ${String(lv)} ratio`).toBeGreaterThan(0.38);
      expect(ratio, `level ${String(lv)} ratio`).toBeLessThan(0.62);
    }
  });

  it("draws uniformly across all 14 kinds in Todos", () => {
    const counts = new Map<GdbCmdKind, number>(GDB_CMD_KINDS.map((k) => [k, 0]));
    const total = 1400;
    for (let i = 0; i < total; i++) {
      const item = generateCommandItemForLevel(777, i, "all");
      expect(generateCommandItemForLevel(777, i, "all")).toEqual(item);
      counts.set(item.kind, (counts.get(item.kind) ?? 0) + 1);
    }
    for (const kind of GDB_CMD_KINDS) {
      const c = counts.get(kind) ?? 0;
      expect(c, `Todos count for ${kind}`).toBeGreaterThan(60);
      expect(c, `Todos count for ${kind}`).toBeLessThan(140);
    }
  });
});
