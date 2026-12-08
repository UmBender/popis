import { describe, expect, it } from "vitest";
import { challengeStorage, defaultChallengeConfig } from "../../challenge/drills";
import { DEFAULT_SETTINGS, memoryStore } from "../../storage/history";
import { challengeStore, currentChallengeConfig } from "./session";
import { localOffsetMin } from "./localOffset";

describe("challengeStore", () => {
  const drill = "gdb-commands";
  const info = challengeStorage(drill);
  const settingsKey = info?.settingsKey ?? "";
  const resultKey = info?.resultKey ?? "";
  const config = defaultChallengeConfig(drill);

  it("answers the settings key with the config and drops writes to it", () => {
    const real = memoryStore({ [settingsKey]: "saved" });
    const store = challengeStore(real, drill, config, () => undefined);
    expect(store.getItem(settingsKey)).toBe(JSON.stringify(config));
    store.setItem(settingsKey, "other");
    expect(real.getItem(settingsKey)).toBe("saved");
  });

  it("passes other keys through and reports only the first result", () => {
    const scores: unknown[] = [];
    const real = memoryStore();
    const store = challengeStore(real, drill, config, (s) => scores.push(s));
    store.setItem("other", "1");
    expect(real.getItem("other")).toBe("1");
    store.setItem(resultKey, JSON.stringify([{ correct: 3, wrong: 1 }]));
    store.setItem(resultKey, JSON.stringify([{ correct: 3, wrong: 1 }, { correct: 9 }]));
    expect(scores).toEqual([{ score: 3, detail: "3/4" }]);
  });

  it("ignores unreadable or non-list results", () => {
    const scores: unknown[] = [];
    const store = challengeStore(memoryStore(), drill, config, (s) => scores.push(s));
    store.setItem(resultKey, "{not json");
    store.setItem(resultKey, "{}");
    store.setItem(resultKey, "[1]");
    expect(scores).toEqual([]);
  });

  it("returns the real store for a calculation mode", () => {
    const real = memoryStore();
    expect(challengeStore(real, "arithmetic", {}, () => undefined)).toBe(real);
  });
});

describe("currentChallengeConfig", () => {
  it("reads a calculation mode's settings and duration", () => {
    const config = currentChallengeConfig("arithmetic", DEFAULT_SETTINGS, memoryStore());
    expect(config).toMatchObject({ durationS: DEFAULT_SETTINGS.durationS });
  });

  it("falls back to the default when nothing valid is saved", () => {
    const info = challengeStorage("gdb-commands");
    const store = memoryStore({ [info?.settingsKey ?? ""]: "{broken" });
    expect(currentChallengeConfig("gdb-commands", DEFAULT_SETTINGS, store)).toEqual(
      defaultChallengeConfig("gdb-commands"),
    );
  });

  it("reads the saved settings of another drill", () => {
    const info = challengeStorage("gdb-commands");
    const saved = defaultChallengeConfig("gdb-commands");
    const store = memoryStore({ [info?.settingsKey ?? ""]: JSON.stringify(saved) });
    expect(currentChallengeConfig("gdb-commands", DEFAULT_SETTINGS, store)).toEqual(saved);
  });

  it("typing reads the saved languages", () => {
    const config = currentChallengeConfig("typing", DEFAULT_SETTINGS, memoryStore());
    expect(config).toHaveProperty("languages");
  });
});

describe("localOffsetMin", () => {
  it("is a whole number of minutes within a day", () => {
    const offset = localOffsetMin(Date.UTC(2026, 11, 8, 12));
    expect(Number.isInteger(offset)).toBe(true);
    expect(Math.abs(offset)).toBeLessThanOrEqual(14 * 60);
  });
});
