import { describe, expect, it } from "vitest";
import { memoryStore } from "./history";
import { EXCLUDED_KEYS } from "./profile";
import {
  loadTypingLearn,
  parseTypingLearn,
  passTypingLesson,
  passTypingStage,
  saveTypingLearn,
  setTypingLearnLayout,
  TYPING_LEARN_KEY,
  TYPING_LEARN_VERSION,
} from "./typing-learn";

const EMPTY = {
  layout: "abnt2",
  passed: { abnt2: [], us: [] },
  stages: { abnt2: {}, us: {} },
};

describe("typing learn storage", () => {
  it("load returns empty progress without data", () => {
    expect(loadTypingLearn(memoryStore())).toEqual(EMPTY);
  });

  it("pass and layout survive a round trip", () => {
    const store = memoryStore();
    passTypingLesson(store, "abnt2", "home-row-1");
    passTypingLesson(store, "abnt2", "home-row-1");
    setTypingLearnLayout(store, "us");
    const next = passTypingLesson(store, "us", "home-row-1");
    expect(next).toEqual({
      layout: "us",
      passed: { abnt2: ["home-row-1"], us: ["home-row-1"] },
      stages: {
        abnt2: { "home-row-1": [1, 2, 3] },
        us: { "home-row-1": [1, 2, 3] },
      },
    });
    expect(loadTypingLearn(store)).toEqual(next);
  });

  it("parse drops bad layouts, unknown ids and duplicates in curriculum order", () => {
    expect(
      parseTypingLearn({
        layout: "dvorak",
        passed: { abnt2: ["home-row-2", "nope", 3, "home-row-1", "home-row-2"], us: "x" },
      }),
    ).toEqual({
      layout: "abnt2",
      passed: { abnt2: ["home-row-1", "home-row-2"], us: [] },
      stages: {
        abnt2: { "home-row-1": [1, 2, 3], "home-row-2": [1, 2, 3] },
        us: {},
      },
    });
    expect(parseTypingLearn(null)).toEqual(EMPTY);
  });

  it("legacy version 1 progress migrates passed lesson ids as stage 1 only", () => {
    const store = memoryStore({
      [TYPING_LEARN_KEY]: JSON.stringify({
        version: 1,
        layout: "abnt2",
        passed: { abnt2: ["home-row-2", "home-row-1", "nope"], us: ["home-row-1"] },
      }),
    });
    expect(loadTypingLearn(store)).toEqual({
      layout: "abnt2",
      passed: { abnt2: [], us: [] },
      stages: {
        abnt2: { "home-row-1": [1], "home-row-2": [1] },
        us: { "home-row-1": [1] },
      },
    });
  });

  it("passTypingStage records stages 1, 2, 3 and promotes lesson to passed only after stage 3", () => {
    const store = memoryStore();
    const after1 = passTypingStage(store, "abnt2", "home-row-1", 1);
    expect(after1.stages.abnt2["home-row-1"]).toEqual([1]);
    expect(after1.passed.abnt2).toEqual([]);

    const after2 = passTypingStage(store, "abnt2", "home-row-1", 2);
    expect(after2.stages.abnt2["home-row-1"]).toEqual([1, 2]);
    expect(after2.passed.abnt2).toEqual([]);

    const after3 = passTypingStage(store, "abnt2", "home-row-1", 3);
    expect(after3.stages.abnt2["home-row-1"]).toEqual([1, 2, 3]);
    expect(after3.passed.abnt2).toEqual(["home-row-1"]);
    expect(JSON.parse(store.getItem(TYPING_LEARN_KEY) ?? "{}")).toMatchObject({
      version: TYPING_LEARN_VERSION,
    });
  });

  it("parseTypingLearn validates stage numbers, drops unknown ids and sorts stages", () => {
    expect(
      parseTypingLearn({
        version: 2,
        layout: "abnt2",
        passed: { abnt2: ["home-row-1"], us: [] },
        stages: {
          abnt2: {
            "home-row-1": [3, 1, 3, 99, "2"],
            "home-row-2": [2, 1, 3],
            unknown: [1, 2, 3],
          },
          us: { "home-row-1": [4] },
        },
      }),
    ).toEqual({
      layout: "abnt2",
      passed: { abnt2: ["home-row-2"], us: [] },
      stages: {
        abnt2: {
          "home-row-1": [1, 3],
          "home-row-2": [1, 2, 3],
        },
        us: {},
      },
    });
    expect(
      parseTypingLearn({
        version: 2,
        layout: "abnt2",
        passed: { abnt2: [], us: [] },
        stages: { abnt2: "bad", us: null },
      }),
    ).toEqual(EMPTY);
  });

  it("broken json and throwing stores fall back to empty progress", () => {
    expect(loadTypingLearn(memoryStore({ [TYPING_LEARN_KEY]: "{" }))).toEqual(EMPTY);
    const throwing = {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("full");
      },
      removeItem: () => undefined,
    };
    expect(loadTypingLearn(throwing)).toEqual(EMPTY);
    expect(() => {
      saveTypingLearn(throwing, { layout: "us", passed: { abnt2: [], us: [] } });
    }).not.toThrow();
  });

  it("progress key stays out of profiles", () => {
    expect(TYPING_LEARN_KEY).toBe("popis.typing-learn");
    expect(EXCLUDED_KEYS).toContain(TYPING_LEARN_KEY);
  });
});
