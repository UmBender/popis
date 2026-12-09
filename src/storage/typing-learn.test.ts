import { describe, expect, it } from "vitest";
import { memoryStore } from "./history";
import { EXCLUDED_KEYS } from "./profile";
import {
  loadTypingLearn,
  parseTypingLearn,
  passTypingLesson,
  saveTypingLearn,
  setTypingLearnLayout,
  TYPING_LEARN_KEY,
} from "./typing-learn";

const EMPTY = { layout: "abnt2", passed: { abnt2: [], us: [] } };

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
    expect(next).toEqual({ layout: "us", passed: { abnt2: ["home-row-1"], us: ["home-row-1"] } });
    expect(loadTypingLearn(store)).toEqual(next);
  });

  it("parse drops bad layouts, unknown ids and duplicates in curriculum order", () => {
    expect(
      parseTypingLearn({
        layout: "dvorak",
        passed: { abnt2: ["home-row-2", "nope", 3, "home-row-1", "home-row-2"], us: "x" },
      }),
    ).toEqual({ layout: "abnt2", passed: { abnt2: ["home-row-1", "home-row-2"], us: [] } });
    expect(parseTypingLearn(null)).toEqual(EMPTY);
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
