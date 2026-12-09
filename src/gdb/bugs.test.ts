import { describe, expect, it } from "vitest";
import { DRILLS } from "../stats/event";
import {
  SESSION_BUGS,
  SESSION_ITEMS,
  checkSessionAnswer,
  scoreSession,
  sessionItemForSeed,
  sessionKc,
  sessionSource,
  type SessionItem,
} from "./bugs";
import { createGdbSession } from "./session";

describe("gdb session catalog", () => {
  it("catalog has at least 20 items with unique ids", () => {
    expect(SESSION_ITEMS.length).toBeGreaterThanOrEqual(20);
    expect(new Set(SESSION_ITEMS.map((i) => i.id)).size).toBe(SESSION_ITEMS.length);
  });

  it("catalog covers every bug class at least three times", () => {
    for (const bug of SESSION_BUGS) {
      expect(SESSION_ITEMS.filter((i) => i.bug === bug).length).toBeGreaterThanOrEqual(3);
    }
    expect([...SESSION_BUGS].sort()).toEqual([
      "int-division",
      "int-overflow",
      "no-base-case",
      "no-reset",
      "off-by-one",
      "out-of-bounds",
    ]);
  });

  it("every item has a question, an answer and a reference script", () => {
    for (const item of SESSION_ITEMS) {
      expect(item.question.length).toBeGreaterThan(0);
      expect(item.answer.trim().length).toBeGreaterThan(0);
      expect(item.script.length).toBeGreaterThan(0);
      expect(sessionSource(item)).toBe(item.lines.join("\n") + "\n");
    }
  });

  it("reference script runs in the engine without errors and shows the answer", () => {
    for (const item of SESSION_ITEMS) {
      const session = createGdbSession(sessionSource(item), item.input);
      const transcript = item.script.map((cmd) => session.exec(cmd)).join("\n");
      expect(transcript, item.id).not.toContain("Undefined command");
      expect(transcript, item.id).not.toContain("The program is not being run.");
      expect(transcript, item.id).toContain(item.answer);
    }
  });

  it("same seed picks the same item and seeds reach several items", () => {
    expect(sessionItemForSeed(42)).toBe(sessionItemForSeed(42));
    const ids = new Set(Array.from({ length: 200 }, (_, s) => sessionItemForSeed(s).id));
    expect(ids.size).toBeGreaterThanOrEqual(10);
  });
});

describe("gdb session scoring", () => {
  const item = (): SessionItem => sessionItemForSeed(0);

  it("checker accepts the answer with extra spaces and rejects another value", () => {
    expect(checkSessionAnswer(item(), `  ${item().answer}  `)).toBe(true);
    expect(checkSessionAnswer(item(), item().answer.replace(/ +/g, "   "))).toBe(true);
    expect(checkSessionAnswer(item(), `${item().answer}9`)).toBe(false);
    expect(checkSessionAnswer(item(), "")).toBe(false);
  });

  it("score compares the command count with the reference script", () => {
    expect(scoreSession(item(), { correct: true, commands: 7, ms: 42_000 })).toEqual({
      correct: true,
      commands: 7,
      reference: item().script.length,
      ms: 42_000,
    });
  });

  it("knowledge component is gdb.session.<bug> and the drill is registered", () => {
    expect(sessionKc("off-by-one")).toBe("gdb.session.off-by-one");
    expect(DRILLS).toContain("gdb.session");
  });
});
