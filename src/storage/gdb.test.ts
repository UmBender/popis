import { describe, expect, it } from "vitest";
import { memoryStore, type KeyValueStore } from "./history";
import {
  DEFAULT_GDB_OUT_SETTINGS,
  DEFAULT_GDB_SETTINGS,
  GDB_KEY,
  GDB_OUT_KEY,
  GDB_OUT_RESULTS_KEY,
  GDB_RESULTS_KEY,
  MAX_GDB_RESULTS,
  appendGdbOutResult,
  appendGdbResult,
  loadGdbOutResults,
  loadGdbOutSettings,
  loadGdbResults,
  loadGdbSettings,
  parseGdbOutSettings,
  parseGdbSettings,
  saveGdbOutSettings,
  saveGdbSettings,
  type GdbCmdResult,
  type GdbOutResult,
} from "./gdb";

// T25 AC-7 & T95 AC-7, AC-8: GDB Comandos settings (level 1..7 | "all") in popis.gdb and version 2 results in popis.gdb-results.

describe("gdb settings and results storage (AC-7, AC-8)", () => {
  it("loads default settings on an empty store", () => {
    expect(loadGdbSettings(memoryStore())).toEqual(DEFAULT_GDB_SETTINGS);
    expect(DEFAULT_GDB_SETTINGS.durationS).toBe(60);
    expect(DEFAULT_GDB_SETTINGS.level).toBe(1);
  });

  it("saves and reloads valid settings in popis.gdb", () => {
    const store = memoryStore();
    saveGdbSettings(store, { durationS: 120, level: 5 });
    expect(store.getItem(GDB_KEY)).toBeTruthy();
    expect(loadGdbSettings(store)).toEqual({
      durationS: 120,
      level: 5,
    });

    saveGdbSettings(store, { durationS: 30, level: "all" });
    expect(loadGdbSettings(store)).toEqual({
      durationS: 30,
      level: "all",
    });
  });

  it("falls back to defaults on invalid fields or corrupt JSON", () => {
    expect(parseGdbSettings(null)).toEqual(DEFAULT_GDB_SETTINGS);
    expect(parseGdbSettings({ durationS: 999, level: 99 })).toEqual(DEFAULT_GDB_SETTINGS);
    expect(parseGdbSettings({ durationS: 30, level: "invalid" })).toEqual({
      durationS: 30,
      level: 1,
    });
    expect(loadGdbSettings(memoryStore({ [GDB_KEY]: "{bad" }))).toEqual(DEFAULT_GDB_SETTINGS);
  });

  it("migrates legacy settings with kinds to level 1 while keeping durationS", () => {
    expect(parseGdbSettings({ durationS: 120, kinds: ["andar", "pilha"] })).toEqual({
      durationS: 120,
      level: 1,
    });
    const store = memoryStore({
      [GDB_KEY]: JSON.stringify({ durationS: 30, kinds: ["vigia"] }),
    });
    expect(loadGdbSettings(store)).toEqual({ durationS: 30, level: 1 });
  });

  it("saves version 2 results with level, discards legacy version 1 results on load, and trims to MAX_GDB_RESULTS", () => {
    const store = memoryStore();
    const sample = (i: number): GdbCmdResult => ({
      version: 2,
      durationS: 60,
      level: 3,
      seed: i,
      correct: 8,
      wrong: 2,
      skipped: 1,
      finishedAt: 1000 + i,
    });
    for (let i = 0; i < MAX_GDB_RESULTS + 5; i++) {
      appendGdbResult(store, sample(i));
    }
    const loaded = loadGdbResults(store);
    expect(loaded).toHaveLength(MAX_GDB_RESULTS);
    expect(loaded[0]?.seed).toBe(5);
    expect(loaded.at(-1)?.seed).toBe(MAX_GDB_RESULTS + 4);

    const legacyV1 = {
      version: 1,
      durationS: 60,
      seed: 99,
      correct: 10,
      wrong: 0,
      skipped: 0,
      finishedAt: 500,
    };
    const corrupt = memoryStore({
      [GDB_RESULTS_KEY]: JSON.stringify([
        legacyV1,
        { ...sample(2), level: 99 },
        sample(1),
        { bad: true },
        null,
      ]),
    });
    expect(loadGdbResults(corrupt)).toEqual([sample(1)]);
    expect(loadGdbResults(memoryStore({ [GDB_RESULTS_KEY]: "{" }))).toEqual([]);
  });

  it("tolerates quota errors when saving settings or results", () => {
    const full: KeyValueStore = {
      getItem: () => null,
      setItem: () => {
        throw new Error("quota");
      },
    };
    expect(() => {
      saveGdbSettings(full, DEFAULT_GDB_SETTINGS);
      appendGdbResult(full, {
        version: 2,
        durationS: 60,
        level: 1,
        seed: 1,
        correct: 5,
        wrong: 0,
        skipped: 0,
        finishedAt: 1000,
      });
    }).not.toThrow();
  });

  it("loads default GDB Saída settings on an empty store and saves version 2 settings", () => {
    const store = memoryStore();
    expect(loadGdbOutSettings(store)).toEqual(DEFAULT_GDB_OUT_SETTINGS);
    expect(DEFAULT_GDB_OUT_SETTINGS).toEqual({
      version: 2,
      durationS: 60,
      level: 1,
    });

    saveGdbOutSettings(store, { version: 2, durationS: 120, level: 5 });
    expect(store.getItem(GDB_OUT_KEY)).toBeTruthy();
    expect(loadGdbOutSettings(store)).toEqual({
      version: 2,
      durationS: 120,
      level: 5,
    });

    saveGdbOutSettings(store, { version: 2, durationS: 30, level: "all" });
    expect(loadGdbOutSettings(store)).toEqual({
      version: 2,
      durationS: 30,
      level: "all",
    });

    expect(parseGdbOutSettings(null)).toEqual(DEFAULT_GDB_OUT_SETTINGS);
    expect(parseGdbOutSettings({ version: 2, durationS: 99, level: 9 })).toEqual(
      DEFAULT_GDB_OUT_SETTINGS,
    );
    expect(parseGdbOutSettings({ version: 2, durationS: 30, level: "bad" })).toEqual({
      version: 2,
      durationS: 30,
      level: 1,
    });
    expect(loadGdbOutSettings(memoryStore({ [GDB_OUT_KEY]: "{bad" }))).toEqual(
      DEFAULT_GDB_OUT_SETTINGS,
    );
  });

  it("migrates legacy gdb-output settings with kinds or without version 2 to level 1 while keeping durationS", () => {
    expect(
      parseGdbOutSettings({ durationS: 120, level: 3, kinds: ["formato", "memoria"] }),
    ).toEqual({
      version: 2,
      durationS: 120,
      level: 1,
    });
    expect(parseGdbOutSettings({ durationS: 30, level: 2 })).toEqual({
      version: 2,
      durationS: 30,
      level: 1,
    });
    expect(
      parseGdbOutSettings({ version: 2, durationS: 30, level: 4, kinds: ["sizeof"] }),
    ).toEqual({
      version: 2,
      durationS: 30,
      level: 1,
    });
    const store = memoryStore({
      [GDB_OUT_KEY]: JSON.stringify({ durationS: 120, level: 2, kinds: ["ponteiro"] }),
    });
    expect(loadGdbOutSettings(store)).toEqual({ version: 2, durationS: 120, level: 1 });
  });

  it("saves version 2 gdb-output results with level and discards legacy version 1 results on load", () => {
    const store = memoryStore();
    const sample = (i: number): GdbOutResult => ({
      version: 2,
      durationS: 60,
      level: 4,
      seed: i,
      correct: 6,
      wrong: 1,
      skipped: 0,
      finishedAt: 2000 + i,
    });
    for (let i = 0; i < MAX_GDB_RESULTS + 3; i++) {
      appendGdbOutResult(store, sample(i));
    }
    const loaded = loadGdbOutResults(store);
    expect(loaded).toHaveLength(MAX_GDB_RESULTS);
    expect(loaded[0]?.seed).toBe(3);

    const legacyV1 = {
      version: 1,
      durationS: 60,
      level: 2,
      seed: 99,
      correct: 5,
      wrong: 0,
      skipped: 0,
      finishedAt: 1000,
    };
    const corrupt = memoryStore({
      [GDB_OUT_RESULTS_KEY]: JSON.stringify([
        legacyV1,
        sample(1),
        { version: 2, level: 9 },
        null,
      ]),
    });
    expect(loadGdbOutResults(corrupt)).toEqual([sample(1)]);
    expect(loadGdbOutResults(memoryStore({ [GDB_OUT_RESULTS_KEY]: "{" }))).toEqual([]);
  });
});
