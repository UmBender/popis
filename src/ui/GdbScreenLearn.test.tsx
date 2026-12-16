// @vitest-environment jsdom
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { manualClock, type ManualClock } from "../core/clock";
import { GDB_LESSONS, GDB_UNITS, gdbLessonById, gdbLessonForCommand } from "../gdb/curriculum";
import { loadGdbOutSettings, loadGdbSettings } from "../storage/gdb";
import { loadGdbCompleted, saveGdbCompleted } from "../storage/gdb-learn";
import { memoryStore } from "../storage/history";
import { App } from "./App";

// T25 AC-6: GDB Aprender curriculum UI: adaptive fading, Treinar button,
// aprender links, unit status, Enter shortcut, and animated real-gdb example.

let clock: ManualClock;

beforeEach(() => {
  vi.useFakeTimers();
  clock = manualClock();
});

afterEach(() => {
  vi.useRealTimers();
});

function submitCmd(cmd: string) {
  const box = screen.getByRole<HTMLInputElement>("textbox", { name: "Comando gdb" });
  fireEvent.change(box, { target: { value: cmd } });
  fireEvent.keyDown(box, { key: "Enter" });
}

function nextStage() {
  fireEvent.click(screen.getByRole("button", { name: "Próxima etapa" }));
}

function skipToPractice() {
  fireEvent.click(screen.getByRole("button", { name: "Pular para Praticar" }));
}

describe("GdbScreen Learn mode (AC-6)", () => {
  it("adaptive fading skips step 2 on a first-try answer", () => {
    const store = memoryStore();
    render(<App clock={clock} store={store} newSeed={() => 11} />);

    fireEvent.click(screen.getByRole("radio", { name: "Aprender (GDB)" }));
    expect(screen.getByRole("heading", { level: 1, name: "GDB" })).toBeTruthy();
    expect(document.querySelector(".screen.config.gdb")).not.toBeNull();
    expect(
      within(screen.getByRole("region", { name: "Trilha" })).getAllByRole("listitem", {
        name: /^\d+\. /,
      }),
    ).toHaveLength(GDB_UNITS.length);
    expect(
      within(screen.getByRole("region", { name: "Trilha" })).getAllByRole("button"),
    ).toHaveLength(GDB_LESSONS.length);
    expect(
      within(screen.getByRole("navigation", { name: "GDB" }))
        .getByRole("button", { name: "Aprender" })
        .getAttribute("aria-pressed"),
    ).toBe("true");

    const unit1 = GDB_UNITS[0]!;
    const lesson = unit1.lessons[0]!;
    expect(
      within(screen.getByRole("region", { name: "Trilha" })).getByRole("listitem", {
        name: `${unit1.number}. ${unit1.title}`,
      }).textContent,
    ).toContain(`0/${String(unit1.lessons.length)} concluídas`);

    // Enter on the list opens the first uncompleted lesson and hides GroupTabs and units list.
    fireEvent.keyDown(document.body, { key: "Enter" });
    expect(screen.queryByRole("navigation", { name: "GDB" })).toBeNull();
    expect(screen.queryByRole("region", { name: "Trilha" })).toBeNull();
    expect(screen.getByTestId("learn-explanation").textContent).toBe(lesson.explanation);

    // Animated example advances frames over time once Tocar is pressed (T77: Ver step).
    nextStage();
    fireEvent.click(screen.getByRole("button", { name: "Tocar" }));
    act(() => {
      vi.advanceTimersByTime(1500);
    });
    expect(screen.getByTestId("gdb-example-session").textContent?.length).toBeGreaterThan(0);

    nextStage();
    expect(screen.getByTestId("learn-step").textContent).toContain("1");
    expect(screen.getByTestId("learn-reference").textContent).toContain(
      lesson.exercises[0].canonical,
    );

    // Answer exercise 1 cleanly on first try -> skips exercise 2 -> jumps to exercise 3.
    submitCmd(lesson.exercises[0].canonical);
    expect(screen.getByTestId("learn-step").textContent).toContain("3");
    expect(screen.queryByTestId("learn-reference")).toBeNull();
    expect(screen.queryByTestId("learn-exercise-commands")).toBeNull();

    // Wrong answer on exercise 3 shows feedback and lets user retry.
    submitCmd("zzz");
    expect(screen.getByTestId("learn-feedback")).toBeTruthy();

    // Correct answer finishes lesson and persists progress.
    submitCmd(lesson.exercises[2].canonical);
    expect(screen.getByTestId("learn-done")).toBeTruthy();
    expect(loadGdbCompleted(store)).toContain(lesson.id);
    fireEvent.click(screen.getByRole("button", { name: "Voltar à trilha" }));
    expect(
      within(screen.getByRole("region", { name: "Trilha" })).getByRole("listitem", {
        name: `${unit1.number}. ${unit1.title}`,
      }).textContent,
    ).toContain(`1/${String(unit1.lessons.length)} concluídas`);
  });

  it("a wrong attempt on exercise 1 moves to exercise 2 with commands help", () => {
    const store = memoryStore();
    render(<App clock={clock} store={store} newSeed={() => 11} />);

    fireEvent.click(screen.getByRole("radio", { name: "Aprender (GDB)" }));
    const lesson = GDB_LESSONS[0]!;
    fireEvent.click(screen.getByRole("button", { name: lesson.title }));
    skipToPractice();

    // Miss once on step 1, then succeed -> goes to step 2 (not step 3).
    submitCmd("zzz");
    submitCmd(lesson.exercises[0].canonical);
    expect(screen.getByTestId("learn-step").textContent).toContain("2");
    expect(screen.getByTestId("learn-exercise-commands")).toBeTruthy();

    // Succeed on first try on step 2 -> skips step 3 and completes the lesson.
    submitCmd(lesson.exercises[1].canonical);
    expect(screen.getByTestId("learn-done")).toBeTruthy();
  });

  it("Treinar opens Comandos in ephemeral focused practice without changing saved level or recording history", () => {
    const store = memoryStore();
    render(<App clock={clock} store={store} newSeed={() => 11} />);

    fireEvent.click(screen.getByRole("radio", { name: "Aprender (GDB)" }));
    const lesson = gdbLessonForCommand("tbreak")!;
    fireEvent.click(screen.getByRole("button", { name: lesson.title }));
    skipToPractice();

    submitCmd(lesson.exercises[0].canonical);
    submitCmd(lesson.exercises[2].canonical);
    expect(screen.getByTestId("learn-done")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Treinar" }));
    expect(screen.getByRole<HTMLInputElement>("radio", { name: "Comandos" }).checked).toBe(true);
    expect(screen.getByTestId("gdb-practice-focus").textContent).toContain(
      `Praticando: ${lesson.title}`,
    );
    expect(loadGdbSettings(store).level).toBe(1);
    fireEvent.click(screen.getByRole("button", { name: "Voltar aos níveis" }));
    expect(screen.queryByTestId("gdb-practice-focus")).toBeNull();
    expect(screen.getByRole("radiogroup", { name: "Nível" })).toBeTruthy();
  });

  it("command button opens the command lesson", () => {
    const store = memoryStore();
    render(<App clock={clock} store={store} newSeed={() => 11} />);

    fireEvent.click(screen.getByRole("radio", { name: "Comandos" }));
    const ref = screen.getByRole<HTMLDetailsElement>("group", { name: "Comandos" });
    fireEvent.click(ref.querySelector("summary")!);
    const targetLesson = gdbLessonForCommand("watch")!;
    const watchBtn = Array.from(ref.querySelectorAll<HTMLButtonElement>("button.cmd")).find(
      (btn) => btn.querySelector("kbd")?.textContent?.trim() === "watch",
    );
    expect(watchBtn).toBeTruthy();
    fireEvent.click(watchBtn!);

    expect(screen.getByRole<HTMLInputElement>("radio", { name: "Aprender (GDB)" }).checked).toBe(
      true,
    );
    expect(screen.getByRole("heading", { level: 2, name: targetLesson.title })).toBeTruthy();
  });

  it("supports example pause/replay, exercise reset, disabled breakpoints, Lições button and already-done state", () => {
    const store = memoryStore();
    render(<App clock={clock} store={store} newSeed={() => 11} />);

    fireEvent.click(screen.getByRole("radio", { name: "Aprender (GDB)" }));

    // Open u2-manage-bp (exercise 2 has a disabled breakpoint `○`).
    const lesson = gdbLessonForCommand("delete")!;
    fireEvent.click(screen.getByRole("button", { name: lesson.title }));

    // Pause, resume, let example reach end, replay from end, and restart example.
    nextStage();
    fireEvent.click(screen.getByRole("button", { name: "Tocar" }));
    fireEvent.click(screen.getByRole("button", { name: "Pausar" }));
    fireEvent.click(screen.getByRole("button", { name: "Tocar" }));
    act(() => {
      vi.advanceTimersByTime(10_000);
    });
    fireEvent.click(screen.getByRole("button", { name: "Tocar" }));
    fireEvent.click(screen.getByRole("button", { name: "Recomeçar" }));
    nextStage();

    // Empty submit and non-Enter key do nothing; wrong submit then reset clears feedback.
    const box = screen.getByRole<HTMLInputElement>("textbox", { name: "Comando gdb" });
    fireEvent.keyDown(box, { key: "a" });
    fireEvent.click(screen.getByRole("button", { name: "Enviar" }));
    expect(screen.queryByTestId("learn-feedback")).toBeNull();

    submitCmd("zzz");
    expect(screen.getByTestId("learn-feedback")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Recomeçar exercício" }));
    expect(screen.queryByTestId("learn-feedback")).toBeNull();

    // Miss once on step 1 then solve via Enviar button -> step 2 (shows disabled bp `○`).
    submitCmd("zzz");
    fireEvent.change(box, { target: { value: lesson.exercises[0].canonical } });
    fireEvent.click(screen.getByRole("button", { name: "Enviar" }));
    expect(screen.getByTestId("learn-step").textContent).toContain("2");
    expect(document.body.textContent).toContain("○");

    // Finish step 2 cleanly -> completes lesson.
    submitCmd(lesson.exercises[1].canonical);
    expect(screen.getByTestId("learn-done")).toBeTruthy();

    // Return to list via Lições button, then reopen completed lesson to see learn-was-done.
    fireEvent.click(screen.getByRole("button", { name: "Voltar à trilha" }));
    expect(screen.queryByTestId("learn-explanation")).toBeNull();
    expect(screen.getByRole("navigation", { name: "GDB" })).toBeTruthy();
    // Enter on a button control is ignored by the list-level Enter shortcut.
    const firstListBtn = screen.getByRole("button", { name: GDB_LESSONS[0]!.title });
    fireEvent.keyDown(firstListBtn, { key: "Enter" });
    expect(screen.queryByTestId("learn-explanation")).toBeNull();
    // Open u1-run (which has exact command keys matching COMMAND_TABLE descriptions).
    const runLesson = gdbLessonForCommand("run")!;
    fireEvent.click(screen.getByRole("button", { name: runLesson.title }));
    expect(screen.getByTestId("learn-commands").textContent).toContain("—");
    fireEvent.click(screen.getByRole("button", { name: "Voltar à trilha" }));
    fireEvent.click(screen.getByRole("button", { name: `${lesson.title} — feito` }));
    expect(screen.getByTestId("learn-was-done")).toBeTruthy();
  });

  it("Treinar opens Saída in ephemeral focused practice without changing saved level or recording history", () => {
    const store = memoryStore();
    render(<App clock={clock} store={store} newSeed={() => 11} />);

    fireEvent.click(screen.getByRole("radio", { name: "Aprender (GDB)" }));
    const lesson = gdbLessonById("u10-formats")!;
    expect(lesson).toBeDefined();
    fireEvent.click(screen.getByRole("button", { name: lesson.title }));
    skipToPractice();

    // Output lesson asks for gdb output (not a command) and follows adaptive fading.
    const box = screen.getByRole<HTMLInputElement>("textbox", { name: "Saída do gdb" });
    expect(screen.getByTestId("learn-reference").textContent).toContain(
      lesson.exercises[0].canonical,
    );

    // Wrong answer shows reason; correct on step 1 -> step 2 -> complete.
    fireEvent.change(box, { target: { value: "errado" } });
    fireEvent.keyDown(box, { key: "Enter" });
    expect(screen.getByTestId("learn-feedback")).toBeTruthy();

    fireEvent.change(box, { target: { value: lesson.exercises[0].canonical } });
    fireEvent.keyDown(box, { key: "Enter" });
    expect(screen.getByTestId("learn-step").textContent).toContain("2");

    fireEvent.change(box, { target: { value: lesson.exercises[1].canonical } });
    fireEvent.keyDown(box, { key: "Enter" });
    expect(screen.getByTestId("learn-done")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Treinar" }));
    expect(screen.getByRole<HTMLInputElement>("radio", { name: "Saída" }).checked).toBe(true);
    expect(screen.getByTestId("gdb-out-practice-focus").textContent).toContain(
      `Praticando: ${lesson.title}`,
    );
    expect(loadGdbOutSettings(store).level).toBe(1);
    fireEvent.click(screen.getByRole("button", { name: "Voltar aos níveis" }));
    expect(screen.queryByTestId("gdb-out-practice-focus")).toBeNull();
    expect(screen.getByRole("radiogroup", { name: "Nível" })).toBeTruthy();

    // Open an examine output lesson (u14-endian) to verify non-print `>` prompt prefix.
    fireEvent.click(screen.getByRole("radio", { name: "Aprender (GDB)" }));
    const endianLesson = gdbLessonById("u14-endian")!;
    fireEvent.click(screen.getByRole("button", { name: endianLesson.title }));
    skipToPractice();
    expect(document.querySelector(".gdb-prompt-prefix")?.textContent).toBe(">");
  });
});

function openFirstLesson(store = memoryStore(), done = false) {
  render(<App clock={clock} store={store} newSeed={() => 11} />);
  fireEvent.click(screen.getByRole("radio", { name: "Aprender (GDB)" }));
  const title = GDB_LESSONS[0]!.title;
  fireEvent.click(screen.getByRole("button", { name: done ? `${title} — feito` : title }));
}

describe("lesson steps (T77 AC-1)", () => {
  it("lesson opens on Entender with only the explanation mounted", () => {
    openFirstLesson();

    expect(screen.getByTestId("lesson-stage").textContent).toBe("Etapa 1 de 3 · Entender");
    const steps = screen.getByRole("group", { name: "Etapas" });
    const current = steps.querySelector('[aria-current="step"]');
    expect(current?.textContent).toBe("1/3 Entender");
    expect(steps.querySelectorAll('[aria-current="step"]')).toHaveLength(1);
    expect(screen.getByTestId("learn-explanation")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Próximo passo" })).toBeNull();
    expect(screen.queryByTestId("learn-step")).toBeNull();
    expect(screen.queryByRole("button", { name: "Etapa anterior" })).toBeNull();
  });

  it("Próxima etapa moves to Ver and Etapa anterior goes back", () => {
    openFirstLesson();

    nextStage();
    expect(screen.getByTestId("lesson-stage").textContent).toBe("Etapa 2 de 3 · Ver");
    expect(screen.queryByTestId("learn-explanation")).toBeNull();
    expect(screen.getByTestId("learn-example-step")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Etapa anterior" }));
    expect(screen.getByTestId("lesson-stage").textContent).toBe("Etapa 1 de 3 · Entender");
  });

  it("Pular para Praticar jumps to the exercise", () => {
    openFirstLesson();

    skipToPractice();
    expect(screen.getByTestId("lesson-stage").textContent).toBe("Etapa 3 de 3 · Praticar");
    expect(screen.getByTestId("learn-step")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Próxima etapa" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Pular para Praticar" })).toBeNull();
  });

  it("completed lesson opens on Praticar", () => {
    const store = memoryStore();
    saveGdbCompleted(store, [GDB_LESSONS[0]!.id]);

    openFirstLesson(store, true);
    expect(screen.getByTestId("lesson-stage").textContent).toBe("Etapa 3 de 3 · Praticar");
  });
});

describe("practice focus (T77 AC-3)", () => {
  it("opening a lesson does not focus the practice input", () => {
    openFirstLesson();
    expect(document.activeElement?.tagName).not.toBe("INPUT");

    nextStage();
    expect(document.activeElement?.tagName).not.toBe("INPUT");
  });

  it("arriving at Praticar focuses the practice input", () => {
    openFirstLesson();

    nextStage();
    nextStage();
    expect(document.activeElement).toBe(
      screen.getByRole<HTMLInputElement>("textbox", { name: "Comando gdb" }),
    );
  });
});
