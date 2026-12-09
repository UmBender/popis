import { describe, expect, it } from "vitest";
import { GDB_UNITS as T53_UNITS, type GdbCommandExercise } from "./curriculum";
import {
  createGdbSession,
  EXECUTABLE_PROGRAM_IDS,
  executeLessonCommand,
  isExecutableExercise,
} from "./session";
import { nextFadingStep, nextUncompleted, unitStatus } from "../learn/curriculum";
import { LESSON_TRANSCRIPTS } from "./cases/transcripts";
import { checkCommand } from "./check";
import { checkOutput } from "./check-output";
import { COMMAND_TABLE } from "./commands";
import {
  GDB_LESSONS,
  GDB_UNITS,
  OUTPUT_FORMAT_TABLE,
  gdbCommandDescription,
  gdbLessonById,
  gdbLessonForCommand,
  gdbLessonForOutputKey,
  isOutputLesson,
} from "./curriculum";
import { programById, type GdbProgram } from "./programs";

// T25 AC-6 & T26 AC-8: ordered 14-unit GDB curriculum (units 1-9 commands, units 10-14 output),
// short explanations, 3 exercises validated by their checker, and oracle transcripts.

describe("gdb curriculum (AC-6, T26 AC-8)", () => {
  it("has 15 units in order covering commands (1-9), output/memory (10-14) and hunting (15)", () => {
    expect(GDB_UNITS).toHaveLength(15);
    expect(GDB_UNITS.map((u) => u.number)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15,
    ]);
    const ids = GDB_LESSONS.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const lesson of GDB_LESSONS) {
      expect(gdbLessonById(lesson.id)).toBe(lesson);
    }
    expect(gdbLessonById("non-existent")).toBeUndefined();
    expect(gdbCommandDescription("non-existent")).toBeUndefined();
    expect(gdbLessonForOutputKey("non-existent")).toBeUndefined();
  });

  it("every command of the table appears in exactly one lesson", () => {
    const expectedKeys = COMMAND_TABLE.map((c) => c.key);
    const counts = new Map<string, number>();

    for (const lesson of GDB_LESSONS) {
      for (const key of lesson.helpKeys) {
        counts.set(key, (counts.get(key) ?? 0) + 1);
      }
    }

    for (const key of expectedKeys) {
      expect(counts.get(key), `helpKey ${key}`).toBe(1);
      expect(gdbLessonForCommand(key), `gdbLessonForCommand(${key})`).toBeDefined();
      expect(gdbCommandDescription(key), `gdbCommandDescription(${key})`).toBeTruthy();
    }
    expect(counts.size).toBe(expectedKeys.length);
  });

  it("every lesson has a short explanation and 3 exercises whose answers pass the checker", () => {
    for (const lesson of GDB_LESSONS) {
      expect(lesson.title.length, lesson.id).toBeGreaterThan(2);
      expect(lesson.explanation.length, lesson.id).toBeGreaterThan(20);
      expect(lesson.explanation, lesson.id).toMatch(/[ãçõáéíóú]| de | o | a /);
      const sentences = lesson.explanation
        .split(/[.!?]+(?:\s|$)/)
        .map((s) => s.trim())
        .filter((s) => s.length > 0);
      expect(sentences.length, `${lesson.id}: ${lesson.explanation}`).toBeLessThanOrEqual(3);

      expect(lesson.exercises, lesson.id).toHaveLength(3);
      lesson.exercises.forEach((ex, idx) => {
        const label = `${lesson.id}#${String(idx + 1)}`;
        const prog = programById(ex.programId);
        expect(prog.lines.length, label).toBeGreaterThan(0);
        if (ex.mode === "output") {
          const res = checkOutput(ex.canonical, ex.canonical, { kind: ex.commandKind });
          expect(res.ok, `${label} output canonical "${ex.canonical}"`).toBe(true);
        } else {
          const res = checkCommand(ex.canonical, ex.expected, ex.context);
          expect(res.ok, `${label} canonical "${ex.canonical}"`).toBe(true);
        }
        expect(ex.prompt.length, label).toBeGreaterThan(5);
      });
    }
  });

  it("output lessons have examples checked by the oracle and exercises whose answers pass the output checker", () => {
    const outputUnits = GDB_UNITS.filter((u) => u.number >= 10 && u.number <= 14);
    expect(outputUnits.map((u) => u.number)).toEqual([10, 11, 12, 13, 14]);
    const outputLessons = outputUnits.flatMap((u) => u.lessons);
    expect(outputLessons.length).toBeGreaterThanOrEqual(12);

    const unlockedKinds = new Set<string>();
    for (const lesson of outputLessons) {
      expect(isOutputLesson(lesson), lesson.id).toBe(true);
      expect(lesson.explanation, `${lesson.id} backticks`).not.toContain("`");
      expect(LESSON_TRANSCRIPTS[lesson.id], `transcript ${lesson.id}`).toBeDefined();
      for (const k of lesson.practiceOutputKinds ?? []) unlockedKinds.add(k);

      for (const ex of lesson.exercises) {
        expect(ex.mode, lesson.id).toBe("output");
        if (ex.mode === "output") {
          expect(ex.command.length, lesson.id).toBeGreaterThan(1);
          expect(ex.reason.length, lesson.id).toBeGreaterThan(5);
          expect(checkOutput(ex.canonical, ex.canonical, { kind: ex.commandKind }).ok).toBe(true);
        }
      }
    }

    for (const kind of [
      "formato",
      "char",
      "expressao",
      "array",
      "string",
      "struct",
      "ponteiro",
      "sizeof",
      "memoria",
    ]) {
      expect(unlockedKinds.has(kind), `output kind ${kind}`).toBe(true);
    }

    for (const entry of OUTPUT_FORMAT_TABLE) {
      expect(gdbLessonForOutputKey(entry.key), `output ref ${entry.key}`).toBeDefined();
    }
  });

  it("every lesson example has an oracle transcript", () => {
    for (const lesson of GDB_LESSONS) {
      const transcript = LESSON_TRANSCRIPTS[lesson.id];
      expect(transcript, `missing oracle transcript for ${lesson.id}`).toBeDefined();
      if (transcript === undefined) continue;
      expect(transcript.programId).toBe(lesson.example.programId);
      expect(transcript.frames.length, lesson.id).toBe(lesson.example.steps.length + 1);
      expect(transcript.frames[0]?.cmd, lesson.id).toBeNull();
      const prog = programById(transcript.programId);
      for (const frame of transcript.frames) {
        if (frame.line !== null) {
          expect(frame.line, lesson.id).toBeGreaterThanOrEqual(1);
          expect(frame.line, lesson.id).toBeLessThanOrEqual(prog.lines.length);
        }
        // Raw x86-64 memory addresses must be masked as ADDR (while hex integer values like 0xffffffff stay intact).
        for (const out of frame.output) {
          expect(out, `${lesson.id} unmasked address`).not.toMatch(
            /\b0x(?:0{4,}(?:40|7f|5[56])|7f[0-9a-f]{8}|5[56][0-9a-f]{8}|40[0-9a-f]{4})/i,
          );
        }
      }
    }

    // Breakpoints set before `run` must not light up the current-line arrow.
    const breakTranscript = LESSON_TRANSCRIPTS["u2-break"];
    expect(breakTranscript?.frames[1]?.line).toBeNull();
    expect(breakTranscript?.frames[1]?.breakpoints).toEqual([11]);
    expect(breakTranscript?.frames[3]?.line).toBe(11);
  });

  it("shared curriculum helpers work with GDB units and lessons", () => {
    const u1 = GDB_UNITS[0]!;
    expect(unitStatus(u1, new Set())).toBe("new");
    expect(unitStatus(u1, new Set([u1.lessons[0]!.id]))).toBe("in-progress");
    expect(unitStatus(u1, new Set(u1.lessons.map((l) => l.id)))).toBe("done");
    expect(nextUncompleted(GDB_LESSONS, new Set())?.id).toBe(GDB_LESSONS[0]?.id);
    expect(nextFadingStep(0, true)).toBe(2);
    expect(nextFadingStep(1, true)).toBe("done");
  });
});

describe("T53 curriculum", () => {
  it("unit 15 Caçar o bug has one lesson per strategy", () => {
    const unit = T53_UNITS.find((u) => u.number === 15);
    expect(unit?.id).toBe("u15-cacar");
    expect(unit?.title).toBe("Caçar o bug");
    expect(unit?.lessons.length).toBe(3);
    const commands = unit?.lessons.flatMap((l) => l.commands) ?? [];
    expect(commands).toEqual(expect.arrayContaining(["break", "watch", "bt"]));
  });

  const commandExercises = T53_UNITS.flatMap((u) => u.lessons)
    .flatMap((l) => l.exercises)
    .filter((e): e is GdbCommandExercise => e.mode !== "output");

  // A program of the T27 subset: line 6 is `ans += i;`, line 4 the `solve` header.
  const subsetProgram: GdbProgram = {
    id: "subset-sum",
    file: "sol.cpp",
    title: "Soma 1..n",
    tags: [],
    lines: [
      "#include <iostream>",
      "using namespace std;",
      "",
      "int solve(int n) {",
      "  int ans = 0;",
      "  for (int i = 1; i <= n; i++) {",
      "    ans += i;",
      "  }",
      "  return ans;",
      "}",
      "int main() {",
      "  int n;",
      "  cin >> n;",
      '  cout << solve(n) << "\\n";',
      "  return 0;",
      "}",
    ],
    stdin: "4\n",
    functions: [],
    targets: [],
  };
  const exercise = commandExercises[0]!;
  const stoppedAt = (
    line: number | null,
    breakpoints: readonly number[],
    running: boolean,
  ): GdbCommandExercise => ({
    ...exercise,
    stop: {
      ...exercise.stop,
      line,
      running,
      breakpoints: breakpoints.map((l, i) => ({ id: i + 1, line: l, enabled: true })),
    },
  });

  const rewritten = ["sum-loop", "dfs-tree", "two-pointers", "segfault-ptr"];

  it("every rewritten lesson program parses in the T27 subset", () => {
    expect([...EXECUTABLE_PROGRAM_IDS].sort()).toEqual([...rewritten].sort());
    for (const id of rewritten) {
      const prog = programById(id);
      expect(prog.lines[0], id).toBe("#include <iostream>");
      expect(prog.lines[1], id).toBe("using namespace std;");
      expect(
        () => createGdbSession(prog.lines.join("\n") + "\n", prog.stdin ?? ""),
        id,
      ).not.toThrow();
    }
  });

  it("executable lesson exercises exist in every unit from 2 to 9", () => {
    for (const unit of T53_UNITS.slice(1, 9)) {
      const exercises = unit.lessons.flatMap((l) => l.exercises);
      expect(
        exercises.some((e) => isExecutableExercise(e)),
        unit.id,
      ).toBe(true);
    }
  });

  it("isExecutableExercise marks only command exercises of the rewritten programs", () => {
    const all = T53_UNITS.flatMap((u) => u.lessons).flatMap((l) => l.exercises);
    for (const e of all) {
      const want = e.mode !== "output" && rewritten.includes(e.programId);
      expect(isExecutableExercise(e), `${e.programId}: ${e.canonical}`).toBe(want);
    }
  });

  it("executeLessonCommand runs the canonical command of every executable exercise", () => {
    let ran = 0;
    for (const e of commandExercises) {
      const out = executeLessonCommand(e, e.canonical);
      if (!rewritten.includes(e.programId)) {
        expect(out, `${e.programId}: ${e.canonical}`).toBeNull();
        continue;
      }
      expect(out, `${e.programId}: ${e.canonical}`).not.toBeNull();
      expect(out, `${e.programId}: ${e.canonical}`).not.toContain("Undefined command");
      expect(out).toBe(executeLessonCommand(e, e.canonical, programById(e.programId)));
      ran++;
    }
    expect(ran).toBeGreaterThanOrEqual(8);
  });

  it("executeLessonCommand runs the command from the exercise stop on a subset program", () => {
    const out = executeLessonCommand(stoppedAt(7, [], true), "print i", subsetProgram);
    expect(out).toBe("$1 = 1");
  });

  it("executeLessonCommand keeps the exercise breakpoints at the stop line", () => {
    const out = executeLessonCommand(stoppedAt(7, [7], true), "continue", subsetProgram);
    expect(out).toBe(
      ["Continuing.", "", "Breakpoint 1, solve (n=4) at sol.cpp:7", "7\t    ans += i;"].join("\n"),
    );
  });

  it("executeLessonCommand leaves the program loaded but not running when the stop is not running", () => {
    const out = executeLessonCommand(stoppedAt(null, [], false), "next", subsetProgram);
    expect(out).toBe("The program is not being run.");
  });

  it("executeLessonCommand returns null for text that is not a gdb command", () => {
    expect(executeLessonCommand(stoppedAt(7, [], true), "frobnicate", subsetProgram)).toBeNull();
  });
});
