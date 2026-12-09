// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { manualClock, type ManualClock } from "../core/clock";
import { GDB_LESSONS, type GdbLesson, type GdbLessonExercise } from "../gdb/curriculum";
import { EXECUTABLE_PROGRAM_IDS, executeLessonCommand } from "../gdb/session";
import { memoryStore } from "../storage/history";
import { App } from "./App";

// T121 AC-2: the Aprender screen runs the typed command on the lesson program
// (executar mode) for command exercises of the rewritten programs.

let clock: ManualClock;

beforeEach(() => {
  vi.useFakeTimers();
  clock = manualClock();
});

afterEach(() => {
  vi.useRealTimers();
});

const executable = (e: GdbLessonExercise): boolean =>
  e.mode !== "output" && EXECUTABLE_PROGRAM_IDS.includes(e.programId);

function openLesson(lesson: GdbLesson) {
  render(<App clock={clock} store={memoryStore()} newSeed={() => 11} />);
  fireEvent.click(screen.getByRole("radio", { name: "Aprender (GDB)" }));
  fireEvent.click(screen.getByRole("button", { name: lesson.title }));
  fireEvent.click(screen.getByRole("button", { name: "Pular para Praticar" }));
}

function submit(name: string, text: string) {
  const box = screen.getByRole<HTMLInputElement>("textbox", { name });
  fireEvent.change(box, { target: { value: text } });
  fireEvent.keyDown(box, { key: "Enter" });
}

function executableLesson(): GdbLesson {
  const lesson = GDB_LESSONS.find((l) => executable(l.exercises[0]));
  expect(lesson).toBeDefined();
  return lesson!;
}

describe("GdbScreen Learn executar mode (T121 AC-2)", () => {
  it("learn exercise on an executable program shows the executar mark", () => {
    openLesson(executableLesson());
    expect(screen.getByTestId("learn-executable").textContent).toBe(
      "Executar: o comando roda no programa da lição.",
    );
    expect(screen.queryByTestId("learn-run-output")).toBeNull();
  });

  it("learn executable exercise shows the run transcript of a wrong command", () => {
    const lesson = executableLesson();
    const ex = lesson.exercises[0];
    const typed = ex.canonical === "info locals" ? "backtrace" : "info locals";
    openLesson(lesson);
    submit("Comando gdb", typed);
    expect(screen.getByTestId("learn-step").textContent).toContain("1");
    const out = screen.getByTestId("learn-run-output");
    expect(out.tagName).toBe("PRE");
    expect(out.textContent).toBe(executeLessonCommand(ex as never, typed));
  });

  it("learn executable exercise keeps the run transcript after a correct answer", () => {
    const lesson = executableLesson();
    const ex = lesson.exercises[0];
    openLesson(lesson);
    submit("Comando gdb", ex.canonical);
    expect(screen.getByTestId("learn-step").textContent).not.toContain("Exercício 1 ");
    expect(screen.getByTestId("learn-run-output").textContent).toBe(
      executeLessonCommand(ex as never, ex.canonical),
    );
    fireEvent.click(screen.getByRole("button", { name: "Recomeçar exercício" }));
    expect(screen.queryByTestId("learn-run-output")).toBeNull();
  });

  it("learn executable exercise shows no transcript for text that is not a gdb command", () => {
    openLesson(executableLesson());
    submit("Comando gdb", "zzz");
    expect(screen.getByTestId("learn-feedback")).toBeTruthy();
    expect(screen.queryByTestId("learn-run-output")).toBeNull();
  });

  it("learn exercise on a non-executable program shows no executar mode", () => {
    const lesson = GDB_LESSONS.find(
      (l) => l.exercises[0].mode !== "output" && !executable(l.exercises[0]),
    );
    expect(lesson).toBeDefined();
    openLesson(lesson!);
    submit("Comando gdb", lesson!.exercises[0].canonical === "next" ? "step" : "next");
    expect(screen.queryByTestId("learn-executable")).toBeNull();
    expect(screen.queryByTestId("learn-run-output")).toBeNull();
  });
});
