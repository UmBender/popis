import { describe, expect, it } from "vitest";
import { calcMode, challengeStorage, defaultChallengeConfig, parseChallengeConfig } from "./drills";
import { CHALLENGE_DRILLS } from "./types";

const STORAGE_DRILLS = CHALLENGE_DRILLS.filter((d) => calcMode(d) === null);

describe("challengeStorage", () => {
  it("calculation modes have no storage of their own", () => {
    expect(challengeStorage("arithmetic")).toBeNull();
    expect(calcMode("arithmetic")).toBe("arithmetic");
  });

  it.each(STORAGE_DRILLS)("%s has distinct settings and result keys", (drill) => {
    const info = challengeStorage(drill);
    expect(info).not.toBeNull();
    expect(info?.settingsKey).not.toBe(info?.resultKey);
  });

  it.each(STORAGE_DRILLS)("%s stores the default config as a JSON value", (drill) => {
    const stored = challengeStorage(drill)?.stored(defaultChallengeConfig(drill));
    expect(stored).not.toBeUndefined();
  });

  it("vim-edit stores the config with the edit drill selected", () => {
    const stored = challengeStorage("vim-edit")?.stored(defaultChallengeConfig("vim-edit"));
    expect(stored).toMatchObject({ drill: "edit" });
  });

  it("typing stores the languages list", () => {
    const stored = challengeStorage("typing")?.stored({ languages: ["cpp"] });
    expect(stored).toEqual(["cpp"]);
  });

  it("typing and text score words per minute and accuracy", () => {
    for (const drill of ["typing", "text"] as const) {
      expect(challengeStorage(drill)?.scoreOf({ wpm: 41.6, accuracy: 0.953 })).toEqual({
        score: 42,
        detail: "95%",
      });
      expect(challengeStorage(drill)?.scoreOf("x")).toBeNull();
    }
  });

  it("vim drills score the targets reached", () => {
    for (const drill of ["vim-motion", "vim-edit"] as const) {
      expect(challengeStorage(drill)?.scoreOf({ reached: 7, skipped: 2 })).toEqual({
        score: 7,
        detail: "7/9",
      });
      expect(challengeStorage(drill)?.scoreOf(null)).toBeNull();
    }
  });

  it.each([
    "gdb-commands",
    "gdb-output",
    "shell-commands",
    "compile-read",
    "wa-hunt",
    "stl",
    "icpc",
  ] as const)("%s scores correct over all questions", (drill) => {
    const info = challengeStorage(drill);
    expect(info?.scoreOf({ correct: 5, wrong: 2, skipped: 1 })).toEqual({
      score: 5,
      detail: "5/8",
    });
    expect(info?.scoreOf([])).toBeNull();
  });

  it("regex-practice scores correct over correct plus skipped", () => {
    const info = challengeStorage("regex-practice");
    expect(info?.scoreOf({ correct: 4, skipped: 1 })).toEqual({ score: 4, detail: "4/5" });
    expect(info?.scoreOf(undefined)).toBeNull();
  });

  it("a score treats missing or non-finite numbers as zero", () => {
    expect(challengeStorage("stl")?.scoreOf({ correct: Infinity })).toEqual({
      score: 0,
      detail: "0/0",
    });
  });
});

describe("parseChallengeConfig", () => {
  it("typing rejects an empty or unknown language list and sorts a valid one", () => {
    expect(parseChallengeConfig("typing", { languages: [] })).toBeNull();
    expect(parseChallengeConfig("typing", { languages: ["klingon"] })).toBeNull();
    expect(parseChallengeConfig("typing", {})).toBeNull();
    expect(parseChallengeConfig("typing", { languages: ["python", "cpp", "cpp"] })).toEqual(
      parseChallengeConfig("typing", { languages: ["cpp", "python"] }),
    );
  });

  it("an array or a primitive is not a config", () => {
    expect(parseChallengeConfig("text", [])).toBeNull();
    expect(parseChallengeConfig("text", 3)).toBeNull();
  });
});
