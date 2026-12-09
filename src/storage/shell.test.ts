import { describe, expect, it } from "vitest";
import { memoryStore } from "./history";
import {
  appendShellResult,
  DEFAULT_SHELL_SETTINGS,
  loadShellResults,
  loadShellSettings,
  MAX_SHELL_RESULTS,
  parseShellSettings,
  saveShellSettings,
  SHELL_KEY,
  SHELL_RESULTS_KEY,
  type ShellCmdResult,
} from "./shell";

// T39 AC-7 & T99 AC-7, AC-8: Shell Comandos settings and version 2 results stored cleanly.

describe("shell storage (T39 AC-7, T99 AC-7, AC-8)", () => {
  it("falls back to defaults on empty or corrupt popis.shell", () => {
    const store = memoryStore();
    expect(loadShellSettings(store)).toEqual(DEFAULT_SHELL_SETTINGS);
    expect(DEFAULT_SHELL_SETTINGS).toEqual({ version: 2, durationS: 60, level: 1 });

    store.setItem(SHELL_KEY, "{not json");
    expect(loadShellSettings(store)).toEqual(DEFAULT_SHELL_SETTINGS);

    expect(parseShellSettings({ durationS: 999, level: 9 })).toEqual(DEFAULT_SHELL_SETTINGS);
  });

  it("saves and reloads valid level and Todos settings in popis.shell", () => {
    const store = memoryStore();
    const custom = { version: 2, durationS: 120, level: 4 } as const;
    saveShellSettings(store, custom);
    expect(store.getItem(SHELL_KEY)).toBeTruthy();
    expect(loadShellSettings(store)).toEqual(custom);

    const allSettings = { version: 2, durationS: 30, level: "all" } as const;
    saveShellSettings(store, allSettings);
    expect(loadShellSettings(store)).toEqual(allSettings);
  });

  it("migrates legacy settings with kinds to level 1 while keeping valid durationS", () => {
    expect(parseShellSettings({ durationS: 30, kinds: ["texto", "arquivos"] })).toEqual({
      version: 2,
      durationS: 30,
      level: 1,
    });
    expect(parseShellSettings({ durationS: 120, level: 3, kinds: ["texto"] })).toEqual({
      version: 2,
      durationS: 120,
      level: 1,
    });
    expect(parseShellSettings({ durationS: 999, kinds: ["texto"] })).toEqual({
      version: 2,
      durationS: 60,
      level: 1,
    });
  });

  it("saves version 2 results with level and discards legacy version 1 results on load", () => {
    const store = memoryStore();
    expect(loadShellResults(store)).toEqual([]);

    store.setItem(
      SHELL_RESULTS_KEY,
      JSON.stringify([
        {
          version: 1,
          durationS: 60,
          seed: 7,
          correct: 5,
          wrong: 1,
          skipped: 0,
          finishedAt: 500,
        },
        { bad: true },
        null,
        "x",
      ]),
    );
    expect(loadShellResults(store)).toEqual([]);

    const sample = (i: number): ShellCmdResult => ({
      version: 2,
      durationS: 60,
      level: i % 2 === 0 ? 2 : "all",
      seed: i,
      correct: i % 10,
      wrong: 1,
      skipped: 0,
      finishedAt: 1000 + i,
    });

    for (let i = 0; i < MAX_SHELL_RESULTS + 5; i++) {
      appendShellResult(store, sample(i));
    }
    const loaded = loadShellResults(store);
    expect(loaded).toHaveLength(MAX_SHELL_RESULTS);
    expect(loaded[0]?.seed).toBe(5);
    expect(loaded[loaded.length - 1]?.seed).toBe(MAX_SHELL_RESULTS + 4);
  });
});
