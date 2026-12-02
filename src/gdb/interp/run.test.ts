import { describe, expect, it } from "vitest";
import { evalGdbCommand } from "../format";
import { CompileError } from "./errors";
import { INTERP_PROGRAMS, type InterpProgram } from "./programs/catalog";
import { RECORDED } from "./programs/recorded";
import {
  DEFAULT_STACK_SIZE,
  DEFAULT_STEP_LIMIT,
  ERR_FINISH_OUTERMOST,
  ERR_NOT_RUNNING,
  LIBC_FRAME,
  startSession,
  type CommandResult,
  type InterpSession,
  type SessionOptions,
} from "./run";
import { programSource } from "./trace";

// T27 AC-3: the execution API that T53 builds on. Stop lines come from the
// recorded gdb runs (src/gdb/interp/programs/recorded.ts).

function program(id: string): InterpProgram {
  const found = INTERP_PROGRAMS.find((p) => p.id === id);
  if (found === undefined) throw new Error(`no program ${id}`);
  return found;
}

function start(id: string, options?: SessionOptions): InterpSession {
  const p = program(id);
  return startSession(programSource(p), p.input, options);
}

function src(lines: readonly string[]): string {
  return lines.join("\n") + "\n";
}

function currentLine(session: InterpSession): number | null {
  return session.current.kind === "stop" ? session.current.frame.line : null;
}

/** Runs `next` until the session stops at `line` (at most 200 commands). */
function nextUntilLine(session: InterpSession, line: number): void {
  for (let i = 0; i < 200 && currentLine(session) !== line; i++) session.next();
  expect(currentLine(session)).toBe(line);
}

function print(session: InterpSession, expr: string, level = 0): string {
  const res = evalGdbCommand(`p ${expr}`, session.memory(level));
  if (!res.ok) throw new Error(res.error);
  return res.output;
}

function ok(result: CommandResult): CommandResult & { ok: true } {
  expect(result.ok).toBe(true);
  return result as CommandResult & { ok: true };
}

describe("session start and stepping (AC-3)", () => {
  it("start stops at the first recorded line of main with no arguments", () => {
    const session = start("fact");
    const first = RECORDED["fact"]?.runs["next"]?.[0];
    expect(first).toMatchObject({ kind: "stop", line: 13 });
    expect(session.current).toEqual({
      kind: "stop",
      frame: { level: 0, func: "main", line: 13, args: [] },
      depth: 1,
    });
    expect(session.output).toBe("");
  });

  it("step enters a user function and next steps over it", () => {
    const viaNext = start("fact");
    viaNext.next();
    expect(ok(viaNext.next()).event).toMatchObject({ kind: "stop", frame: { line: 15 } });

    const viaStep = start("fact");
    viaStep.next();
    expect(ok(viaStep.step()).event).toEqual({
      kind: "stop",
      frame: { level: 0, func: "fact", line: 5, args: [{ name: "n", value: "4" }] },
      depth: 2,
    });
  });

  it("frames list the call stack innermost first with the call line of each caller", () => {
    const session = start("fact");
    session.next();
    session.step();
    session.step();
    session.step();
    expect(session.frames()).toEqual([
      { level: 0, func: "fact", line: 5, args: [{ name: "n", value: "3" }] },
      { level: 1, func: "fact", line: 8, args: [{ name: "n", value: "4" }] },
      { level: 2, func: "main", line: 14, args: [] },
    ]);
    expect(session.current).toMatchObject({ kind: "stop", depth: 3 });
  });

  it("finish returns to the caller with the value formatted like print", () => {
    const session = start("fact");
    session.next();
    session.step();
    expect(session.finish()).toEqual({
      ok: true,
      event: {
        kind: "stop",
        frame: { level: 0, func: "main", line: 14, args: [] },
        depth: 1,
        value: "24",
      },
    });
  });

  it("finish after a call whose result is discarded stops at the next line with the value", () => {
    const session = start("discard-call");
    session.next();
    session.step();
    expect(ok(session.finish()).event).toEqual({
      kind: "stop",
      frame: { level: 0, func: "main", line: 12, args: [] },
      depth: 1,
      value: "1",
    });
  });

  it("finish in main is an error and the position stays", () => {
    const session = start("fact");
    const before = session.current;
    expect(session.finish()).toEqual({ ok: false, error: ERR_FINISH_OUTERMOST });
    expect(ERR_FINISH_OUTERMOST).toBe('"finish" not meaningful in the outermost frame.');
    expect(session.current).toEqual(before);
  });
});

describe("session memory (AC-3)", () => {
  it("memory exposes each frame's variables to the T26 evaluator", () => {
    const session = start("fact");
    session.next();
    session.step();
    session.step();
    session.step();
    expect(print(session, "n")).toBe("3");
    expect(print(session, "n", 1)).toBe("4");
    expect(print(session, "n", 2)).toBe("4");
    expect(print(session, "r", 2)).toBe("0");
    expect(session.memory(0).vars.has("r")).toBe(false);
  });

  it("memory hides a for variable outside the loop and shows it inside", () => {
    const session = start("for-sum");
    nextUntilLine(session, 9);
    expect(session.memory().vars.has("i")).toBe(true);
    expect(print(session, "i")).toBe("1");
    expect(print(session, "sum")).toBe("0");
    nextUntilLine(session, 11);
    expect(session.memory().vars.has("i")).toBe(false);
    expect(print(session, "sum")).toBe("6");
  });

  it("globals are visible in every frame", () => {
    const session = start("global-build");
    session.next();
    session.step();
    expect(session.current).toMatchObject({ kind: "stop", frame: { func: "build", line: 7 } });
    expect(print(session, "n")).toBe("3");
    expect(print(session, "tri[0]")).toBe("0");
    expect(session.memory(1).vars.has("tri")).toBe(true);
  });

  it("locals read as zero and are visible in their whole block", () => {
    const session = start("array-max");
    expect(currentLine(session)).toBe(6);
    expect(print(session, "n")).toBe("0");
    expect(print(session, "a")).toBe("{0, 0, 0, 0, 0, 0, 0, 0, 0, 0}");
  });

  it("memory throws RangeError for a level outside the stack", () => {
    const session = start("fact");
    expect(() => session.memory(1)).toThrow(RangeError);
    expect(() => session.memory(-1)).toThrow(RangeError);
  });

  it("output holds what cout already wrote", () => {
    const session = start("for-sum");
    nextUntilLine(session, 11);
    expect(session.output).toBe("");
    session.next();
    expect(currentLine(session)).toBe(12);
    expect(session.output).toBe("6\n");
  });
});

describe("session end (AC-3)", () => {
  it("main return stops in __libc_start_call_main and the next command exits", () => {
    const session = start("for-sum");
    nextUntilLine(session, 13);
    const libcFrame = { level: 0, func: LIBC_FRAME, line: 0, args: [] };
    expect(LIBC_FRAME).toBe("__libc_start_call_main");
    expect(ok(session.next()).event).toEqual({ kind: "stop", frame: libcFrame, depth: 3 });
    expect(session.frames()).toEqual([libcFrame]);
    expect(session.memory(0).vars.size).toBe(0);
    expect(ok(session.next()).event).toEqual({
      kind: "end",
      exit: { kind: "exited", code: 0 },
    });
    expect(session.current).toEqual({ kind: "end", exit: { kind: "exited", code: 0 } });
    expect(session.frames()).toEqual([]);
    expect(() => session.memory(0)).toThrow(RangeError);
    expect(session.output).toBe("6\n");
  });

  it("commands after the end report that the program is not being run", () => {
    const session = start("exit-code");
    for (let i = 0; i < 50 && session.current.kind === "stop"; i++) session.next();
    expect(session.current).toEqual({ kind: "end", exit: { kind: "exited", code: 3 } });
    expect(session.output).toBe("negative\n");
    expect(ERR_NOT_RUNNING).toBe("The program is not being run.");
    expect(session.step()).toEqual({ ok: false, error: ERR_NOT_RUNNING });
    expect(session.next()).toEqual({ ok: false, error: ERR_NOT_RUNNING });
    expect(session.finish()).toEqual({ ok: false, error: ERR_NOT_RUNNING });
  });

  it("a signal stops in the faulting frame and the next command ends with it", () => {
    const session = start("null-deref");
    for (let i = 0; i < 4; i++) session.next();
    expect(ok(session.next()).event).toEqual({
      kind: "stop",
      frame: { level: 0, func: "get", line: 5, args: [{ name: "p", value: "0x0" }] },
      depth: 2,
      signal: "SIGSEGV",
    });
    expect(ok(session.finish()).event).toEqual({
      kind: "end",
      exit: { kind: "signaled", signal: "SIGSEGV" },
    });
    expect(session.output).toBe("");
  });

  it("step limit ends a session stuck in an infinite loop", () => {
    const spin = src([
      "#include <iostream>",
      "using namespace std;",
      "",
      "void spin() {",
      "  int x = 0;",
      "  while (x >= 0) {",
      "    x = 1;",
      "  }",
      "}",
      "",
      "int main() {",
      "  spin();",
      "  return 0;",
      "}",
    ]);
    const limited = startSession(spin, "", { stepLimit: 1000 });
    expect(ok(limited.next()).event).toEqual({
      kind: "end",
      exit: { kind: "step-limit", limit: 1000 },
    });
    expect(limited.step()).toEqual({ ok: false, error: ERR_NOT_RUNNING });

    expect(DEFAULT_STEP_LIMIT).toBe(100_000);
    const unlimited = startSession(spin, "");
    expect(ok(unlimited.next()).event).toEqual({
      kind: "end",
      exit: { kind: "step-limit", limit: DEFAULT_STEP_LIMIT },
    });
  });

  it("deep recursion stops with SIGSEGV in the recursive function at its header line", () => {
    const down = src([
      "#include <iostream>",
      "using namespace std;",
      "",
      "int down(int n) {",
      "  return down(n + 1);",
      "}",
      "",
      "int main() {",
      "  int r = down(0);",
      "  return r;",
      "}",
    ]);
    expect(DEFAULT_STACK_SIZE).toBe(1_048_576);
    const session = startSession(down, "", { stackSize: 4096 });
    const event = ok(session.next()).event;
    expect(event).toMatchObject({
      kind: "stop",
      frame: { level: 0, func: "down", line: 4 },
      signal: "SIGSEGV",
    });
    expect(event.kind === "stop" && event.depth > 2).toBe(true);
    expect(session.frames()[0]?.args[0]?.name).toBe("n");
    expect(ok(session.next()).event).toEqual({
      kind: "end",
      exit: { kind: "signaled", signal: "SIGSEGV" },
    });
  });

  it("start throws CompileError outside the subset", () => {
    const bad = src([
      "#include <iostream>",
      "using namespace std;",
      "",
      "int main() {",
      "  double d = 1;",
      "  return 0;",
      "}",
    ]);
    expect(() => startSession(bad, "")).toThrow(CompileError);
  });
});
