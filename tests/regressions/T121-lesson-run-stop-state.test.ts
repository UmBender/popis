// Bug: once the lesson programs ran, `executeLessonCommand` rebuilt only the breakpoint
// lines of the exercise stop, so the run ignored the recursion depth, the crash, the
// selected frame, the disabled breakpoints and the displays. The command must run from
// the state the exercise shows.
import { describe, expect, it } from "vitest";
import { GDB_LESSONS, type GdbCommandExercise } from "../../src/gdb/curriculum";
import { executeLessonCommand } from "../../src/gdb/session";

function exercise(lessonId: string, canonical: string): GdbCommandExercise {
  const lesson = GDB_LESSONS.find((l) => l.id === lessonId);
  const found = lesson?.exercises.find((e) => e.canonical === canonical);
  if (found === undefined || found.mode === "output") throw new Error(`${lessonId}: ${canonical}`);
  return found;
}

describe("regression T121 lesson-run-stop-state", () => {
  it("backtrace of a recursion exercise starts at the depth the exercise shows", () => {
    const out = executeLessonCommand(exercise("u5-backtrace", "bt"), "bt");

    expect(out).toContain("dfs (u=4, parent=2, depth=2) at dfs.cpp:7");
    expect(out).toContain("#3 ");
  });

  it("frame exercise runs from its selected frame", () => {
    const out = executeLessonCommand(exercise("u5-frame", "down"), "down");

    expect(out).toMatch(/^#2 .*dfs \(u=1, parent=0, depth=0\)/);
  });

  it("crash exercise runs up to the signal, not to a breakpoint before it", () => {
    const out = executeLessonCommand(exercise("u9-signals", "bt"), "bt");

    expect(out).toContain("sum_nodes (p=0x0, steps=2)");
  });

  it("exercise with a disabled breakpoint keeps it disabled", () => {
    const out = executeLessonCommand(exercise("u2-manage-bp", "enable 2"), "info breakpoints");

    expect(out).toMatch(/^2 +breakpoint +keep n /m);
  });

  it("exercise with an active display can remove it", () => {
    const out = executeLessonCommand(exercise("u4-display", "undisplay 1"), "undisplay 1");

    expect(out).not.toContain("No display number");
  });
});
