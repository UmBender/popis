import { describe, expect, it } from "vitest";
import { SESSION_COMMANDS, SESSION_ORACLE_SCRIPTS } from "./session";

describe("gdb session oracle scripts", () => {
  it("every session command has at least five scripts", () => {
    for (const cmd of SESSION_COMMANDS) {
      const n = SESSION_ORACLE_SCRIPTS.filter((s) =>
        s.commands.some((c) => c === cmd || c.startsWith(cmd + " ")),
      ).length;
      expect(n, cmd).toBeGreaterThanOrEqual(5);
    }
  });

  it("scripts cover recursion, program exit, watchpoint scope and signals", () => {
    const edges = new Set(SESSION_ORACLE_SCRIPTS.flatMap((s) => s.edges));
    for (const edge of ["recursion", "exit", "watch-scope", "signal"] as const) {
      expect(edges.has(edge), edge).toBe(true);
    }
  });

  it("session commands list the T53 commands", () => {
    expect([...SESSION_COMMANDS].sort()).toEqual([
      "advance",
      "break",
      "bt",
      "condition",
      "continue",
      "display",
      "down",
      "finish",
      "frame",
      "ignore",
      "next",
      "print",
      "run",
      "step",
      "tbreak",
      "until",
      "up",
      "watch",
    ]);
  });
});
