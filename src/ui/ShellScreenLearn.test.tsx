// @vitest-environment jsdom
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { manualClock, type ManualClock } from "../core/clock";
import {
  SHELL_LESSONS,
  SHELL_UNITS,
  shellLessonById,
  shellLessonForCommand,
} from "../shell/curriculum";
import { memoryStore } from "../storage/history";
import { loadShellSettings } from "../storage/shell";
import { loadShellCompleted, saveShellCompleted } from "../storage/shell-learn";
import { App } from "./App";

// T39 AC-6: Shell Aprender curriculum UI — adaptive fading, animated oracle terminal,
// unit status, Treinar jump to Comandos, and aprender links.

let clock: ManualClock;

beforeEach(() => {
  vi.useFakeTimers();
  clock = manualClock();
});

afterEach(() => {
  vi.useRealTimers();
});

function submitCmd(cmd: string) {
  const box = screen.getByRole<HTMLInputElement>("textbox", { name: "Comando bash" });
  fireEvent.change(box, { target: { value: cmd } });
  fireEvent.keyDown(box, { key: "Enter" });
}

function nextStage() {
  fireEvent.click(screen.getByRole("button", { name: "Próxima etapa" }));
}

function skipToPractice() {
  fireEvent.click(screen.getByRole("button", { name: "Pular para Praticar" }));
}

describe("ShellScreen Learn mode (AC-6)", () => {
  it("adaptive fading skips step 2 on a first-try answer and persists progress", () => {
    const store = memoryStore();
    render(<App clock={clock} store={store} newSeed={() => 17} />);

    fireEvent.click(screen.getByRole("radio", { name: "Aprender (Shell)" }));
    expect(screen.getByRole("heading", { level: 1, name: "Shell" })).toBeTruthy();
    expect(document.querySelector(".screen.config.shell-drill")).not.toBeNull();
    expect(
      within(screen.getByRole("region", { name: "Trilha" })).getAllByRole("listitem", {
        name: /^\d+\. /,
      }),
    ).toHaveLength(SHELL_UNITS.length);
    expect(
      within(screen.getByRole("region", { name: "Trilha" })).getAllByRole("button"),
    ).toHaveLength(SHELL_LESSONS.length);
    expect(
      within(screen.getByRole("navigation", { name: "Shell" }))
        .getByRole("button", { name: "Aprender" })
        .getAttribute("aria-pressed"),
    ).toBe("true");

    const unit1 = SHELL_UNITS[0]!;
    const lesson = unit1.lessons[0]!;
    expect(
      within(screen.getByRole("region", { name: "Trilha" })).getByRole("listitem", {
        name: `${unit1.number}. ${unit1.title}`,
      }).textContent,
    ).toContain(`0/${String(unit1.lessons.length)} concluídas`);

    // Enter on list opens next uncompleted lesson and hides GroupTabs and units list.
    fireEvent.keyDown(document.body, { key: "Enter" });
    expect(screen.queryByRole("navigation", { name: "Shell" })).toBeNull();
    expect(screen.queryByRole("region", { name: "Trilha" })).toBeNull();
    expect(screen.getByTestId("learn-explanation").textContent).toBe(lesson.explanation);

    // Animated terminal example advances over time once Tocar is pressed (T77: Ver step).
    nextStage();
    fireEvent.click(screen.getByRole("button", { name: "Tocar" }));
    act(() => {
      vi.advanceTimersByTime(1500);
    });
    expect(screen.getByTestId("shell-example-terminal").textContent?.length).toBeGreaterThan(0);

    nextStage();
    expect(screen.getByTestId("learn-step").textContent).toContain("1");
    expect(screen.getByTestId("learn-reference").textContent).toContain(
      lesson.exercises[0].canonical,
    );

    // Clean first-try on exercise 1 skips exercise 2 -> exercise 3.
    submitCmd(lesson.exercises[0].canonical);
    expect(screen.getByTestId("learn-step").textContent).toContain("3");
    expect(screen.queryByTestId("learn-reference")).toBeNull();
    expect(screen.queryByTestId("learn-exercise-commands")).toBeNull();

    // Wrong answer shows feedback and allows retry.
    submitCmd("case $x in a) echo a;; esac");
    expect(screen.getByTestId("learn-feedback").textContent).toContain("case");

    // Complete exercise 3 -> persists progress to popis.shell-learn.
    submitCmd(lesson.exercises[2].canonical);
    expect(screen.getByTestId("learn-done")).toBeTruthy();
    expect(loadShellCompleted(store)).toContain(lesson.id);
    fireEvent.click(screen.getByRole("button", { name: "Voltar à trilha" }));
    expect(
      within(screen.getByRole("region", { name: "Trilha" })).getByRole("listitem", {
        name: `${unit1.number}. ${unit1.title}`,
      }).textContent,
    ).toContain(`1/${String(unit1.lessons.length)} concluídas`);
  });

  it("a wrong attempt on exercise 1 moves to exercise 2 with commands help", () => {
    const store = memoryStore();
    render(<App clock={clock} store={store} newSeed={() => 17} />);

    fireEvent.click(screen.getByRole("radio", { name: "Aprender (Shell)" }));
    const lesson = SHELL_LESSONS[0]!;
    fireEvent.click(screen.getByRole("button", { name: lesson.title }));
    skipToPractice();

    submitCmd("echo errado");
    submitCmd(lesson.exercises[0].canonical);
    expect(screen.getByTestId("learn-step").textContent).toContain("2");
    expect(screen.getByTestId("learn-exercise-commands")).toBeTruthy();

    submitCmd(lesson.exercises[1].canonical);
    expect(screen.getByTestId("learn-done")).toBeTruthy();
  });

  it("Treinar opens Comandos in ephemeral focused practice without changing saved level or recording history", () => {
    const store = memoryStore();
    render(<App clock={clock} store={store} newSeed={() => 17} />);

    fireEvent.click(screen.getByRole("radio", { name: "Aprender (Shell)" }));
    const lesson = shellLessonForCommand("diff")!;
    fireEvent.click(screen.getByRole("button", { name: lesson.title }));
    skipToPractice();

    submitCmd(lesson.exercises[0].canonical);
    submitCmd(lesson.exercises[2].canonical);
    expect(screen.getByTestId("learn-done")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Treinar" }));
    expect(screen.getByRole<HTMLInputElement>("radio", { name: "Comandos (Shell)" }).checked).toBe(
      true,
    );
    expect(screen.getByTestId("shell-practice-focus").textContent).toContain(
      `Praticando: ${lesson.title}`,
    );
    expect(loadShellSettings(store).level).toBe(1);
    fireEvent.click(screen.getByRole("button", { name: "Voltar aos níveis" }));
    expect(screen.queryByTestId("shell-practice-focus")).toBeNull();
    expect(screen.getByRole("radiogroup", { name: "Nível" })).toBeTruthy();
  });

  it("command button in Comandos opens the command lesson and supports pause/replay/reset/already-done", () => {
    const store = memoryStore();
    render(<App clock={clock} store={store} newSeed={() => 17} />);

    fireEvent.click(screen.getByRole("radio", { name: "Comandos (Shell)" }));
    const ref = screen.getByRole<HTMLDetailsElement>("group", { name: "Comandos" });
    fireEvent.click(ref.querySelector("summary")!);
    const targetLesson = shellLessonForCommand("ulimit")!;
    const btn = Array.from(ref.querySelectorAll<HTMLButtonElement>("button.cmd")).find(
      (b) => b.querySelector("kbd")?.textContent?.trim() === "ulimit",
    );
    expect(btn).toBeTruthy();
    fireEvent.click(btn!);

    expect(screen.getByRole<HTMLInputElement>("radio", { name: "Aprender (Shell)" }).checked).toBe(
      true,
    );
    expect(screen.getByRole("heading", { level: 2, name: targetLesson.title })).toBeTruthy();

    // Pause, resume, let finish, replay, restart example.
    nextStage();
    fireEvent.click(screen.getByRole("button", { name: "Tocar" }));
    fireEvent.click(screen.getByRole("button", { name: "Pausar" }));
    fireEvent.click(screen.getByRole("button", { name: "Tocar" }));
    act(() => {
      vi.advanceTimersByTime(15_000);
    });
    fireEvent.click(screen.getByRole("button", { name: "Tocar" }));
    fireEvent.click(screen.getByRole("button", { name: "Recomeçar" }));
    nextStage();

    // Empty submit and non-Enter ignored; reset clears feedback.
    const box = screen.getByRole<HTMLInputElement>("textbox", { name: "Comando bash" });
    fireEvent.keyDown(box, { key: "a" });
    fireEvent.click(screen.getByRole("button", { name: "Enviar" }));
    expect(screen.queryByTestId("learn-feedback")).toBeNull();

    submitCmd("echo errado");
    expect(screen.getByTestId("learn-feedback")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Recomeçar exercício" }));
    expect(screen.queryByTestId("learn-feedback")).toBeNull();

    // Finish via Enviar button, go back to list, check Enter on button ignored, reopen -> learn-was-done.
    fireEvent.change(box, { target: { value: targetLesson.exercises[0].canonical } });
    fireEvent.click(screen.getByRole("button", { name: "Enviar" }));
    submitCmd(targetLesson.exercises[2].canonical);
    expect(screen.getByTestId("learn-done")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Voltar à trilha" }));
    expect(screen.queryByTestId("learn-explanation")).toBeNull();
    expect(screen.getByRole("navigation", { name: "Shell" })).toBeTruthy();
    fireEvent.keyDown(screen.getByRole("button", { name: SHELL_LESSONS[0]!.title }), {
      key: "Enter",
    });
    expect(screen.queryByTestId("learn-explanation")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: `${targetLesson.title} — feito` }));
    expect(screen.getByTestId("learn-was-done")).toBeTruthy();

    // Unit 9 lesson (lesson-only) completes cleanly without a Treinar button.
    fireEvent.click(screen.getByRole("button", { name: "Voltar à trilha" }));
    const u9Lesson = SHELL_UNITS[8]!.lessons[0]!;
    fireEvent.click(screen.getByRole("button", { name: u9Lesson.title }));
    skipToPractice();
    submitCmd(u9Lesson.exercises[0].canonical);
    submitCmd(u9Lesson.exercises[2].canonical);
    expect(screen.getByTestId("learn-done")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Treinar" })).toBeNull();
  });

  it("a script lesson shows each line with its note", () => {
    // T54 AC-3: the annotated file comes before the animated terminal.
    const store = memoryStore();
    render(<App clock={clock} store={store} newSeed={() => 17} />);
    fireEvent.click(screen.getByRole("radio", { name: "Aprender (Shell)" }));

    const lesson = shellLessonById("u10-first")!;
    const script = lesson.example.scripts![0]!;
    fireEvent.click(screen.getByRole("button", { name: lesson.title }));
    nextStage();

    const figure = screen.getByTestId("shell-script");
    expect(figure.textContent).toContain(script.file);
    const codes = screen.getAllByTestId("shell-script-code").map((el) => el.textContent);
    const notes = screen.getAllByTestId("shell-script-note").map((el) => el.textContent);
    expect(codes).toEqual(script.lines.map((l) => l.code));
    expect(notes).toEqual(script.lines.map((l) => l.note));
    expect(screen.getByTestId("shell-example-terminal")).toBeTruthy();

    // Lesson 11.6 shows run.sh and stress.sh.
    fireEvent.click(screen.getByRole("button", { name: "Voltar à trilha" }));
    const prova = shellLessonById("u11-prova")!;
    fireEvent.click(screen.getByRole("button", { name: prova.title }));
    nextStage();
    const files = screen.getAllByTestId("shell-script").map((el) => el.dataset["file"]);
    expect(files).toEqual(["run.sh", "stress.sh"]);
  });
});

function openFirstLesson(store = memoryStore(), done = false) {
  render(<App clock={clock} store={store} newSeed={() => 17} />);
  fireEvent.click(screen.getByRole("radio", { name: "Aprender (Shell)" }));
  const title = SHELL_UNITS[0]!.lessons[0]!.title;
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
    saveShellCompleted(store, [SHELL_UNITS[0]!.lessons[0]!.id]);

    openFirstLesson(store, true);
    expect(screen.getByTestId("lesson-stage").textContent).toBe("Etapa 3 de 3 · Praticar");
  });
});
