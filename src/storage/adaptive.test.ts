import { describe, expect, it } from "vitest";
import {
  ADAPTIVE_KEY,
  appendDailySession,
  DEFAULT_ADAPTIVE_SETTINGS,
  isoWeekOf,
  loadAdaptiveSettings,
  parseAdaptiveSettings,
  saveAdaptiveSettings,
} from "./adaptive";
import { memoryStore } from "./history";

describe("adaptive storage (AC-2, AC-6)", () => {
  it("returns defaults when missing or corrupt", () => {
    const store = memoryStore({ [ADAPTIVE_KEY]: "{bad json" });
    expect(loadAdaptiveSettings(store)).toEqual(DEFAULT_ADAPTIVE_SETTINGS);
    expect(parseAdaptiveSettings(null)).toEqual(DEFAULT_ADAPTIVE_SETTINGS);
  });

  it("persists autoLevel flags, targetAccuracy (70%-95%) and weekly dailyMode", () => {
    const store = memoryStore();
    saveAdaptiveSettings(store, {
      ...DEFAULT_ADAPTIVE_SETTINGS,
      autoLevel: {
        ...DEFAULT_ADAPTIVE_SETTINGS.autoLevel,
        "vim-motion": true,
        arithmetic: true,
        estimation: false,
        sums: false,
      },
      targetAccuracy: 0.9,
      dailyMode: "blocked",
      dailyModeWeek: "2026-W47",
    });
    const loaded = loadAdaptiveSettings(store);
    expect(loaded.autoLevel["vim-motion"]).toBe(true);
    expect(loaded.autoLevel.arithmetic).toBe(true);
    expect(loaded.targetAccuracy).toBe(0.9);
    expect(loaded.dailyMode).toBe("blocked");
    expect(loaded.dailyModeWeek).toBe("2026-W47");
  });

  it("clamps invalid targetAccuracy values back to default", () => {
    const parsed = parseAdaptiveSettings({
      autoLevel: "bad",
      targetAccuracy: 0.5,
      dailyMode: "unknown",
      dailySessions: [null, 42, { finishedAt: "nope" }],
    });
    expect(parsed.targetAccuracy).toBe(0.85);
    expect(parsed.dailyMode).toBe("interleaved");
    expect(parsed.dailySessions).toEqual([]);
    expect(parseAdaptiveSettings({ dailySessions: "bad" }).dailySessions).toEqual([]);
  });

  it("appends daily session records for the weekly experiment", () => {
    const store = memoryStore();
    const after = appendDailySession(store, {
      finishedAt: Date.UTC(2026, 10, 21, 12),
      week: "2026-W47",
      mode: "interleaved",
      accuracy: 0.85,
      hitsPerMin: 25,
      itemsCompleted: 20,
    });
    expect(after.dailySessions).toHaveLength(1);
    expect(loadAdaptiveSettings(store).dailySessions[0]?.week).toBe("2026-W47");
  });

  it("preserves optional blocks on DailySessionRecord and rejects malformed blocks", () => {
    const store = memoryStore();
    const blocks = [
      { title: "Aritmética", durationMin: 2 },
      { title: "Revisão espaçada (FSRS)", durationMin: 3 },
    ];
    appendDailySession(store, {
      finishedAt: Date.UTC(2026, 10, 21, 12),
      week: "2026-W47",
      mode: "interleaved",
      accuracy: 0.9,
      hitsPerMin: 20,
      itemsCompleted: 12,
      blocks,
    });
    const loaded = loadAdaptiveSettings(store);
    expect(loaded.dailySessions[0]?.blocks).toEqual(blocks);

    // Legacy record without blocks still loads cleanly.
    const legacy = parseAdaptiveSettings({
      dailySessions: [
        {
          finishedAt: 1000,
          week: "2026-W46",
          mode: "blocked",
          accuracy: 0.8,
          hitsPerMin: 15,
          itemsCompleted: 10,
        },
      ],
    });
    expect(legacy.dailySessions).toHaveLength(1);
    expect(legacy.dailySessions[0]?.blocks).toBeUndefined();

    // Records with malformed blocks are rejected.
    const malformed = [
      "bad",
      [null],
      [{ title: "", durationMin: 2 }],
      [{ title: "Aritmética", durationMin: 0 }],
      [{ title: "Aritmética", durationMin: -1 }],
      [{ title: "Aritmética", durationMin: Number.NaN }],
    ];
    for (const badBlocks of malformed) {
      const parsed = parseAdaptiveSettings({
        dailySessions: [
          {
            finishedAt: 1000,
            week: "2026-W46",
            mode: "interleaved",
            accuracy: 0.8,
            hitsPerMin: 15,
            itemsCompleted: 10,
            blocks: badBlocks,
          },
        ],
      });
      expect(parsed.dailySessions).toEqual([]);
    }
  });

  it("isoWeekOf computes pure UTC ISO week strings", () => {
    expect(isoWeekOf(Date.UTC(2026, 0, 1, 12))).toBe("2026-W01");
    expect(isoWeekOf(Date.UTC(2026, 10, 21, 12))).toBe("2026-W47");
    expect(isoWeekOf(Date.UTC(2024, 11, 30, 12))).toBe("2025-W01");
  });

  it("defaults vim-edit autoLevel to false and persists changes", () => {
    expect(DEFAULT_ADAPTIVE_SETTINGS.autoLevel["vim-edit"]).toBe(false);
    expect(parseAdaptiveSettings(null).autoLevel["vim-edit"]).toBe(false);
    expect(
      parseAdaptiveSettings({
        autoLevel: { "vim-motion": true, arithmetic: false, estimation: false, sums: false },
      }).autoLevel["vim-edit"],
    ).toBe(false);

    const store = memoryStore();
    saveAdaptiveSettings(store, {
      ...DEFAULT_ADAPTIVE_SETTINGS,
      autoLevel: { ...DEFAULT_ADAPTIVE_SETTINGS.autoLevel, "vim-edit": true },
    });
    expect(loadAdaptiveSettings(store).autoLevel["vim-edit"]).toBe(true);
  });

  it("defaults gdb-commands autoLevel to false and persists changes", () => {
    expect(DEFAULT_ADAPTIVE_SETTINGS.autoLevel["gdb-commands"]).toBe(false);
    expect(parseAdaptiveSettings(null).autoLevel["gdb-commands"]).toBe(false);
    expect(
      parseAdaptiveSettings({
        autoLevel: { "vim-motion": true, arithmetic: false, estimation: false, sums: false },
      }).autoLevel["gdb-commands"],
    ).toBe(false);

    const store = memoryStore();
    saveAdaptiveSettings(store, {
      ...DEFAULT_ADAPTIVE_SETTINGS,
      autoLevel: { ...DEFAULT_ADAPTIVE_SETTINGS.autoLevel, "gdb-commands": true },
    });
    expect(loadAdaptiveSettings(store).autoLevel["gdb-commands"]).toBe(true);
  });

  it("defaults gdb-output autoLevel to false and persists changes", () => {
    expect(DEFAULT_ADAPTIVE_SETTINGS.autoLevel["gdb-output"]).toBe(false);
    expect(parseAdaptiveSettings(null).autoLevel["gdb-output"]).toBe(false);
    expect(
      parseAdaptiveSettings({
        autoLevel: { "vim-motion": true, arithmetic: false, estimation: false, sums: false },
      }).autoLevel["gdb-output"],
    ).toBe(false);

    const store = memoryStore();
    saveAdaptiveSettings(store, {
      ...DEFAULT_ADAPTIVE_SETTINGS,
      autoLevel: { ...DEFAULT_ADAPTIVE_SETTINGS.autoLevel, "gdb-output": true },
    });
    expect(loadAdaptiveSettings(store).autoLevel["gdb-output"]).toBe(true);
  });

  it("defaults shell-commands autoLevel to false and persists changes", () => {
    expect(DEFAULT_ADAPTIVE_SETTINGS.autoLevel["shell-commands"]).toBe(false);
    expect(parseAdaptiveSettings(null).autoLevel["shell-commands"]).toBe(false);
    expect(
      parseAdaptiveSettings({
        autoLevel: { "vim-motion": true, arithmetic: false, estimation: false, sums: false },
      }).autoLevel["shell-commands"],
    ).toBe(false);

    const store = memoryStore();
    saveAdaptiveSettings(store, {
      ...DEFAULT_ADAPTIVE_SETTINGS,
      autoLevel: { ...DEFAULT_ADAPTIVE_SETTINGS.autoLevel, "shell-commands": true },
    });
    expect(loadAdaptiveSettings(store).autoLevel["shell-commands"]).toBe(true);
  });

  it("defaults regex-practice autoLevel to false and persists changes", () => {
    expect(DEFAULT_ADAPTIVE_SETTINGS.autoLevel["regex-practice"]).toBe(false);
    expect(parseAdaptiveSettings(null).autoLevel["regex-practice"]).toBe(false);
    expect(
      parseAdaptiveSettings({
        autoLevel: { "vim-motion": true, arithmetic: false, estimation: false, sums: false },
      }).autoLevel["regex-practice"],
    ).toBe(false);

    const store = memoryStore();
    saveAdaptiveSettings(store, {
      ...DEFAULT_ADAPTIVE_SETTINGS,
      autoLevel: { ...DEFAULT_ADAPTIVE_SETTINGS.autoLevel, "regex-practice": true },
    });
    expect(loadAdaptiveSettings(store).autoLevel["regex-practice"]).toBe(true);
  });
});

describe("daily typing settings (T33 AC-4)", () => {
  it("default daily typing block is on and lasts 5 minutes", () => {
    expect(DEFAULT_ADAPTIVE_SETTINGS.dailyTyping).toEqual({ enabled: true, minutes: 5 });
    expect(parseAdaptiveSettings(null).dailyTyping).toEqual({ enabled: true, minutes: 5 });
    expect(parseAdaptiveSettings({ targetAccuracy: 0.9 }).dailyTyping).toEqual({
      enabled: true,
      minutes: 5,
    });
  });

  it("daily typing settings persist in popis.adaptive.v1", () => {
    const store = memoryStore();
    saveAdaptiveSettings(store, {
      ...DEFAULT_ADAPTIVE_SETTINGS,
      dailyTyping: { enabled: false, minutes: 12 },
    });
    expect(loadAdaptiveSettings(store).dailyTyping).toEqual({ enabled: false, minutes: 12 });
    const raw = JSON.parse(store.getItem(ADAPTIVE_KEY) ?? "null") as Record<string, unknown>;
    expect(raw["dailyTyping"]).toEqual({ enabled: false, minutes: 12 });
  });

  it.each([
    [
      { enabled: false, minutes: 3 },
      { enabled: false, minutes: 3 },
    ],
    [
      { enabled: true, minutes: 15 },
      { enabled: true, minutes: 15 },
    ],
    [
      { enabled: "no", minutes: 8 },
      { enabled: true, minutes: 8 },
    ],
    [{ minutes: 7 }, { enabled: true, minutes: 7 }],
    [
      { enabled: false, minutes: 2 },
      { enabled: false, minutes: 5 },
    ],
    [
      { enabled: false, minutes: 16 },
      { enabled: false, minutes: 5 },
    ],
    [
      { enabled: false, minutes: 4.5 },
      { enabled: false, minutes: 5 },
    ],
    [
      { enabled: false, minutes: "7" },
      { enabled: false, minutes: 5 },
    ],
    [
      { enabled: false, minutes: null },
      { enabled: false, minutes: 5 },
    ],
    ["bad", { enabled: true, minutes: 5 }],
    [[false, 8], { enabled: true, minutes: 5 }],
    [null, { enabled: true, minutes: 5 }],
  ])("stored dailyTyping %o loads as %o", (stored, expected) => {
    expect(parseAdaptiveSettings({ dailyTyping: stored }).dailyTyping).toEqual(expected);
  });
});
