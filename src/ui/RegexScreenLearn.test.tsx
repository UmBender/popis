// @vitest-environment jsdom
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { manualClock, type ManualClock } from "../core/clock";
import { REGEX_LESSONS, REGEX_UNITS } from "../regex/curriculum";
import type { RegexItem } from "../regex/types";
import { loadEvents } from "../storage/events";
import { memoryStore } from "../storage/history";
import { loadRegexResults, loadRegexSettings, saveRegexSettings } from "../storage/regex";
import { loadRegexCompleted, saveRegexCompleted } from "../storage/regex-learn";
import { App } from "./App";

// T45 AC-6: Regex Aprender curriculum UI — 9 units, animated highlight example,
// adaptive fading across 3 exercises, persistence in popis.regex-learn, and Treinar jump.

let clock: ManualClock;

beforeEach(() => {
  vi.useFakeTimers();
  clock = manualClock();
});

afterEach(() => {
  vi.useRealTimers();
});

function solveExercise(ex: RegexItem) {
  if (ex.kind === "casar" || ex.kind === "extrair") {
    const box = screen.getByRole<HTMLInputElement>("textbox", { name: "Expressão regular" });
    fireEvent.change(box, { target: { value: ex.canonical } });
    fireEvent.keyDown(box, { key: "Enter" });
  } else if (ex.kind === "trocar") {
    const box = screen.getByRole<HTMLInputElement>("textbox", { name: "Expressão regular" });
    const repl = screen.getByRole<HTMLInputElement>("textbox", { name: "Substituição" });
    fireEvent.change(box, { target: { value: ex.canonical } });
    fireEvent.change(repl, { target: { value: ex.canonicalReplacement } });
    fireEvent.keyDown(repl, { key: "Enter" });
  } else {
    const boxes = screen.getAllByRole<HTMLInputElement>("checkbox", { name: /Linha \d/ });
    ex.expected.forEach((shouldMatch, idx) => {
      if (shouldMatch && boxes[idx] !== undefined) fireEvent.click(boxes[idx]);
    });
    fireEvent.click(screen.getByRole("button", { name: "Conferir" }));
  }
}

function nextStage() {
  fireEvent.click(screen.getByRole("button", { name: "Próxima etapa" }));
}

function skipToPractice() {
  fireEvent.click(screen.getByRole("button", { name: "Pular para Praticar" }));
}

describe("RegexScreen Learn mode (AC-6)", () => {
  it("lists all 9 units, opens next uncompleted with Enter, animates example, and applies adaptive fading", () => {
    const store = memoryStore();
    render(<App clock={clock} store={store} newSeed={() => 17} />);

    fireEvent.click(screen.getByRole("radio", { name: "Aprender (Regex)" }));
    expect(screen.getByRole("heading", { level: 1, name: "Regex" })).toBeTruthy();
    expect(document.querySelector(".screen.config.regex")).not.toBeNull();
    expect(
      within(screen.getByRole("region", { name: "Trilha" })).getAllByRole("listitem", {
        name: /^\d+\. /,
      }),
    ).toHaveLength(REGEX_UNITS.length);
    expect(
      within(screen.getByRole("region", { name: "Trilha" })).getAllByRole("button"),
    ).toHaveLength(REGEX_LESSONS.length);
    expect(
      within(screen.getByRole("navigation", { name: "Regex" }))
        .getByRole("button", { name: "Aprender" })
        .getAttribute("aria-pressed"),
    ).toBe("true");

    const unit1 = REGEX_UNITS[0]!;
    const lesson = unit1.lessons[0]!;
    const band = (unit: (typeof REGEX_UNITS)[number]) =>
      within(screen.getByRole("region", { name: "Trilha" })).getByRole("listitem", {
        name: `${String(unit.number)}. ${unit.title}`,
      });
    expect(band(unit1).textContent).toContain(`0/${String(unit1.lessons.length)} concluídas`);
    for (const unit of REGEX_UNITS) {
      expect(band(unit)).toBeTruthy();
    }

    // Enter opens first uncompleted lesson and hides GroupTabs and units list.
    fireEvent.keyDown(document.body, { key: "Enter" });
    expect(screen.queryByRole("navigation", { name: "Regex" })).toBeNull();
    expect(screen.queryByRole("region", { name: "Trilha" })).toBeNull();
    expect(screen.getByTestId("learn-explanation").textContent).toBe(lesson.explanation);

    // Animated example steps forward over time once Tocar is pressed (T77: Ver step).
    nextStage();
    const step0Pattern = screen.getByTestId("regex-example-pattern").textContent;
    fireEvent.click(screen.getByRole("button", { name: "Tocar" }));
    act(() => {
      vi.advanceTimersByTime(1600);
    });
    expect(screen.getByTestId("regex-example-pattern").textContent).not.toBe(step0Pattern);

    nextStage();
    expect(screen.getByTestId("learn-step").textContent).toContain("1");
    expect(screen.getByTestId("learn-reference").textContent).toContain(
      lesson.exercises[0].canonical,
    );

    // Clean first-try answer on exercise 1 skips exercise 2 and jumps to exercise 3 (no hint).
    solveExercise(lesson.exercises[0]);
    expect(screen.getByTestId("learn-step").textContent).toContain("3");
    expect(screen.queryByTestId("learn-reference")).toBeNull();
    expect(screen.queryByTestId("learn-exercise-tokens")).toBeNull();

    // Finish exercise 3 -> lesson marked complete in popis.regex-learn.
    solveExercise(lesson.exercises[2]);
    expect(screen.getByTestId("learn-done")).toBeTruthy();
    expect(loadRegexCompleted(store)).toContain(lesson.id);

    // Clicking Treinar switches to Prática.
    fireEvent.click(screen.getByRole("button", { name: "Treinar" }));
    expect(screen.getByRole("heading", { level: 1, name: "Regex" })).toBeTruthy();
    expect(
      within(screen.getByRole("navigation", { name: "Regex" }))
        .getByRole("button", { name: "Prática" })
        .getAttribute("aria-pressed"),
    ).toBe("true");
  });

  it("Enter on a focused lesson button is left to the button and does not open the next lesson", () => {
    const store = memoryStore();
    render(<App clock={clock} store={store} newSeed={() => 17} />);

    fireEvent.click(screen.getByRole("radio", { name: "Aprender (Regex)" }));
    const second = REGEX_UNITS[1]!.lessons[0]!;
    const button = screen.getByRole("button", { name: second.title });

    fireEvent.keyDown(button, { key: "Enter" });

    expect(screen.queryByTestId("learn-explanation")).toBeNull();
  });

  it("wrong attempt on exercise 1 moves to exercise 2 with token help", () => {
    const store = memoryStore();
    render(<App clock={clock} store={store} newSeed={() => 17} />);

    fireEvent.click(screen.getByRole("radio", { name: "Aprender (Regex)" }));
    const lesson = REGEX_LESSONS[0]!;
    fireEvent.click(screen.getByRole("button", { name: lesson.title }));
    skipToPractice();

    const box = screen.getByRole<HTMLInputElement>("textbox", { name: "Expressão regular" });
    fireEvent.change(box, { target: { value: "zzzzzz-wrong" } });
    fireEvent.keyDown(box, { key: "Enter" });
    expect(screen.getByTestId("learn-feedback")).toBeTruthy();

    solveExercise(lesson.exercises[0]);
    expect(screen.getByTestId("learn-step").textContent).toContain("2");
    expect(screen.getByTestId("learn-exercise-tokens")).toBeTruthy();
  });

  it("supports example Play/Pause/Restart, exercise restart, extrair/trocar/ler lessons and unit completion", () => {
    const store = memoryStore();
    render(<App clock={clock} store={store} newSeed={() => 17} />);

    fireEvent.click(screen.getByRole("radio", { name: "Aprender (Regex)" }));

    // Complete both lessons of Unit 1 so unit status becomes "concluída".
    const unit1 = REGEX_UNITS[0]!;
    for (const lesson of unit1.lessons) {
      fireEvent.click(screen.getByRole("button", { name: lesson.title }));
      // Pause, resume, advance to end, then click Tocar and Recomeçar.
      nextStage();
      fireEvent.click(screen.getByRole("button", { name: "Tocar" }));
      fireEvent.click(screen.getByRole("button", { name: "Pausar" }));
      fireEvent.click(screen.getByRole("button", { name: "Tocar" }));
      act(() => {
        vi.advanceTimersByTime(6000);
      });
      fireEvent.click(screen.getByRole("button", { name: "Tocar" }));
      fireEvent.click(screen.getByRole("button", { name: "Recomeçar" }));
      nextStage();

      // Empty submit is ignored; non-Enter key is ignored; syntax error shows alert without crashing.
      const box = screen.getByRole<HTMLInputElement>("textbox", { name: "Expressão regular" });
      fireEvent.keyDown(box, { key: "a" });
      fireEvent.keyDown(box, { key: "Enter" });
      fireEvent.change(box, { target: { value: "(unclosed" } });
      act(() => {
        vi.advanceTimersByTime(20);
      });
      expect(screen.getByTestId("regex-error")).toBeTruthy();
      fireEvent.click(screen.getByRole("button", { name: "Recomeçar exercício" }));

      solveExercise(lesson.exercises[0]);
      solveExercise(lesson.exercises[2]);
      expect(screen.getByTestId("learn-done")).toBeTruthy();
      fireEvent.click(screen.getByRole("button", { name: "Voltar à trilha" }));
    }
    const doneBand = within(screen.getByRole("region", { name: "Trilha" })).getByRole("listitem", {
      name: `${String(unit1.number)}. ${unit1.title}`,
    });
    expect(doneBand.getAttribute("data-status")).toBe("done");
    expect(doneBand.textContent).toContain(
      `${String(unit1.lessons.length)}/${String(unit1.lessons.length)} concluídas`,
    );
    doneBand.querySelector("details")!.open = true;

    // Reopening a completed lesson shows "learn-was-done".
    fireEvent.click(screen.getByRole("button", { name: `${unit1.lessons[0]!.title} — feito` }));
    expect(screen.getByTestId("learn-was-done")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Voltar à trilha" }));

    // Exercise an extrair lesson (Unit 5 Capture), a trocar lesson (Unit 6 re.sub), and a ler exercise (Unit 4 Word boundary).
    const capLesson = REGEX_LESSONS.find((l) => l.id === "u5-capture")!;
    fireEvent.click(screen.getByRole("button", { name: capLesson.title }));
    skipToPractice();
    solveExercise(capLesson.exercises[0]);
    solveExercise(capLesson.exercises[2]);
    expect(screen.getByTestId("learn-done")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Voltar à trilha" }));

    const subLesson = REGEX_LESSONS.find((l) => l.id === "u6-re-sub")!;
    fireEvent.click(screen.getByRole("button", { name: subLesson.title }));
    skipToPractice();
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    // Also exercise form submit button click on trocar.
    const boxSub = screen.getByRole<HTMLInputElement>("textbox", { name: "Expressão regular" });
    const replSub = screen.getByRole<HTMLInputElement>("textbox", { name: "Substituição" });
    fireEvent.change(boxSub, { target: { value: subLesson.exercises[0].canonical } });
    fireEvent.change(replSub, {
      target: {
        value:
          subLesson.exercises[0].kind === "trocar"
            ? subLesson.exercises[0].canonicalReplacement
            : "",
      },
    });
    fireEvent.click(screen.getByRole("button", { name: "Enviar" }));
    solveExercise(subLesson.exercises[2]);
    expect(screen.getByTestId("learn-done")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Voltar à trilha" }));

    const wbLesson = REGEX_LESSONS.find((l) => l.id === "u4-word-boundary")!;
    fireEvent.click(screen.getByRole("button", { name: wbLesson.title }));
    skipToPractice();
    solveExercise(wbLesson.exercises[0]);
    // Exercise 3 of u4-word-boundary is a `ler` exercise! Submit wrong first, then right.
    fireEvent.click(screen.getByRole("button", { name: "Conferir" }));
    expect(screen.getByTestId("learn-feedback")).toBeTruthy();
    solveExercise(wbLesson.exercises[2]);
    expect(screen.getByTestId("learn-done")).toBeTruthy();

    // Press Enter on a button control (ignored by global shortcut) after returning to list.
    fireEvent.click(screen.getByRole("button", { name: "Voltar à trilha" }));
    const firstBtn = screen.getByRole("button", {
      name: `${unit1.lessons[0]!.title} — feito`,
    });
    fireEvent.keyDown(firstBtn, { key: "Enter" });
    expect(screen.queryByTestId("learn-explanation")).toBeNull();
  });
});

function openFirstLesson(store = memoryStore(), done = false) {
  render(<App clock={clock} store={store} newSeed={() => 17} />);
  fireEvent.click(screen.getByRole("radio", { name: "Aprender (Regex)" }));
  const title = REGEX_UNITS[0]!.lessons[0]!.title;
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
    saveRegexCompleted(store, [REGEX_UNITS[0]!.lessons[0]!.id]);

    openFirstLesson(store, true);
    expect(screen.getByTestId("lesson-stage").textContent).toBe("Etapa 3 de 3 · Praticar");
  });

  it("Treinar opens Prática in ephemeral focused practice preserving lesson dialect without mutating popis.regex or recording history", () => {
    const store = memoryStore();
    saveRegexSettings(store, { version: 2, dialect: "python", level: 3 });
    const sedLesson = REGEX_LESSONS.find((l) => l.id === "u6-sed-e")!;
    saveRegexCompleted(store, [sedLesson.id]);

    render(<App clock={clock} store={store} newSeed={() => 17} />);
    fireEvent.click(screen.getByRole("radio", { name: "Aprender (Regex)" }));
    fireEvent.click(screen.getByRole("button", { name: `${sedLesson.title} — feito` }));
    fireEvent.click(screen.getByRole("button", { name: "Treinar" }));

    expect(screen.getByTestId("regex-practice-focus").textContent).toContain(
      `Praticando: ${sedLesson.title}`,
    );
    expect(screen.getByRole("button", { name: "Voltar aos níveis" })).toBeTruthy();
    expect(loadRegexSettings(store)).toEqual({ version: 2, dialect: "python", level: 3 });

    fireEvent.click(screen.getByRole("button", { name: "Começar" }));
    expect(screen.getByTestId("regex-dialect-badge").textContent).toBe("grep -E");
    expect(screen.getByTestId("regex-mode-badge").textContent).toBe("sed -E");

    for (let i = 0; i < 5; i++) {
      fireEvent.click(screen.getByRole("button", { name: "Pular" }));
      fireEvent.click(screen.getByRole("button", { name: "Próximo" }));
    }
    expect(screen.getByTestId("result")).toBeTruthy();
    expect(loadRegexResults(store)).toEqual([]);
    expect(loadEvents(store)).toEqual([]);
    expect(loadRegexSettings(store)).toEqual({ version: 2, dialect: "python", level: 3 });
  });
});
