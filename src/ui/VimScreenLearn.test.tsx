// @vitest-environment jsdom
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { manualClock, type ManualClock } from "../core/clock";
import { loadEvents } from "../storage/events";
import { memoryStore, type KeyValueStore } from "../storage/history";
import {
  VIM_EDIT_SETTINGS_KEY,
  loadVimEditResults,
  loadVimEditSettings,
  loadVimSettings,
} from "../storage/vim";
import {
  VIM_LEARN_KEY,
  completeLesson,
  loadCompleted,
  loadUnlocked,
  unlockKind,
} from "../storage/vim-learn";
import { UNITS, curriculumLessonById, type CurriculumLesson } from "../vim/curriculum";
import { generateEdit } from "../vim/drills/edit";
import { REGISTER_KINDS } from "../vim/drills/register-edit";
import { formatKeys, parseKeys } from "../vim/keys";
import { exampleFrames, exerciseFor, lessonFor } from "../vim/lessons";
import { App } from "./App";
import { VimScreen } from "./VimScreen";

// AC-6: the Learn mode: an explanation, an animated example and a guided
// exercise for each kind, which unlocks the free practice of that kind.

const STEP_MS = 600;

let clock: ManualClock;

beforeEach(() => {
  vi.useFakeTimers();
  clock = manualClock();
});

afterEach(() => {
  vi.useRealTimers();
});

function setup(store: KeyValueStore = memoryStore(), drill: "learn" | "edit" = "learn") {
  store.setItem(VIM_EDIT_SETTINGS_KEY, JSON.stringify({ drill, durationS: 60, level: 1 }));
  render(<VimScreen clock={clock} store={store} newSeed={() => 21} onBack={vi.fn()} />);
  return store;
}

/** The whole app, with a Vim item chosen in the tree (T18). */
function openFromTree(store: KeyValueStore, item: string) {
  store.setItem(VIM_EDIT_SETTINGS_KEY, JSON.stringify({ durationS: 60, level: 1 }));
  render(<App clock={clock} store={store} newSeed={() => 21} />);
  fireEvent.click(screen.getByRole("radio", { name: item }));
  return store;
}

const box = () => screen.getByRole<HTMLTextAreaElement>("textbox", { name: "Teclas do Vim" });

function advance(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

function press(keys: string) {
  for (const key of parseKeys(keys)) {
    const named = { "<CR>": "Enter", "<Esc>": "Escape", "<BS>": "Backspace" }[key];
    const ctrl = /^<C-(.)>$/.exec(key);
    if (ctrl !== null) fireEvent.keyDown(box(), { key: ctrl[1], ctrlKey: true });
    else fireEvent.keyDown(box(), { key: named ?? key });
  }
}

function nextStage() {
  fireEvent.click(screen.getByRole("button", { name: "Próxima etapa" }));
}

function skipToPractice() {
  fireEvent.click(screen.getByRole("button", { name: "Pular para Praticar" }));
}

function play() {
  fireEvent.click(screen.getByRole("button", { name: "Tocar" }));
}

const open = (kind: (typeof REGISTER_KINDS)[number]) => {
  fireEvent.click(screen.getByRole("button", { name: new RegExp(lessonFor(kind).title) }));
};

describe("VimScreen Learn mode", () => {
  it("the Aprender item opens Learn, which is saved", () => {
    // T18: the drill is a tree item, not a Treino choice.
    const store = openFromTree(memoryStore(), "Edição");
    fireEvent.click(screen.getByRole("radio", { name: "Aprender" }));
    expect(screen.getByRole("heading", { level: 1, name: "Vim" })).toBeTruthy();
    expect(
      within(screen.getByRole("navigation", { name: "Vim" }))
        .getByRole("button", { name: "Aprender" })
        .getAttribute("aria-pressed"),
    ).toBe("true");
    expect(loadVimEditSettings(store).drill).toBe("learn");
  });

  it("lists units in centered .screen.config as track bands with lesson buttons", () => {
    setup();
    expect(document.querySelector(".screen.config.vim")).not.toBeNull();
    expect(
      within(screen.getByRole("region", { name: "Trilha" })).getAllByRole("listitem", {
        name: /^\d+\. /,
      }),
    ).toHaveLength(UNITS.length);
    for (const kind of REGISTER_KINDS) {
      const button = screen.getByRole("button", { name: new RegExp(lessonFor(kind).title) });
      expect(button.className).toContain("btn");
      expect(button.textContent).not.toContain("feito");
    }
  });

  it("a lesson shows its explanation and commands", () => {
    setup();
    open("number-lines");
    const lesson = lessonFor("number-lines");
    expect(screen.getByTestId("learn-explanation").textContent).toBe(lesson.explanation);
    for (const command of lesson.commands) {
      expect(within(screen.getByTestId("learn-commands")).getByText(command)).toBeTruthy();
    }
  });

  it("the example plays one key every 600 ms and the buffer changes", () => {
    setup();
    open("number-lines");
    nextStage();
    const lesson = lessonFor("number-lines");
    const frames = exampleFrames(lesson);
    const keys = parseKeys(lesson.example.keys);
    expect(screen.getByTestId("learn-buffer").textContent).toBe(lesson.example.lines.join("\n"));
    expect(screen.getByTestId("learn-keys").textContent).toBe("");
    play();
    advance(STEP_MS);
    expect(screen.getByTestId("learn-keys").textContent).toBe(keys[0]);
    expect(screen.getByTestId("learn-buffer").textContent).toBe(
      (frames[1]?.lines ?? []).join("\n"),
    );
    advance(STEP_MS * keys.length);
    expect(screen.getByTestId("learn-buffer").textContent).toBe(lesson.example.after.join("\n"));
  });

  it("Pausar stops the animation and Tocar goes on", () => {
    setup();
    open("number-lines");
    nextStage();
    play();
    advance(STEP_MS * 2);
    fireEvent.click(screen.getByRole("button", { name: "Pausar" }));
    const shown = screen.getByTestId("learn-keys").textContent;
    advance(STEP_MS * 5);
    expect(screen.getByTestId("learn-keys").textContent).toBe(shown);
    fireEvent.click(screen.getByRole("button", { name: "Tocar" }));
    advance(STEP_MS);
    expect(screen.getByTestId("learn-keys").textContent?.length).toBeGreaterThan(
      shown?.length ?? 0,
    );
  });

  it("Recomeçar goes back to the first frame and plays again", () => {
    setup();
    open("number-lines");
    nextStage();
    play();
    advance(STEP_MS * 3);
    fireEvent.click(screen.getByRole("button", { name: "Recomeçar" }));
    expect(screen.getByTestId("learn-keys").textContent).toBe("");
    advance(STEP_MS);
    expect(screen.getByTestId("learn-keys").textContent).not.toBe("");
  });

  it("the exercise shows the reference and highlights the next key", () => {
    setup();
    open("swap-columns");
    skipToPractice();
    const edit = exerciseFor(lessonFor("swap-columns"));
    const keys = parseKeys(edit.reference);
    expect(screen.getByTestId("learn-reference").textContent).toBe(keys.join(" "));
    expect(screen.getByTestId("learn-next-key").textContent).toBe(keys[0]);
    press(keys[0] as string);
    expect(screen.getByTestId("learn-next-key").textContent).toBe(keys[1]);
    expect(screen.getByTestId("vim-code").textContent).toBe(edit.lines.join("\n"));
  });

  it("a wrong key leaves the highlight on the key still to be typed", () => {
    setup();
    open("number-lines");
    skipToPractice();
    const keys = parseKeys(exerciseFor(lessonFor("number-lines")).reference);
    press("z");
    expect(screen.getByTestId("learn-next-key").textContent).toBe(keys[0]);
  });

  it("typing the reference finishes the exercise, unlocks the kind and enables its practice", () => {
    const store = setup();
    open("number-lines");
    skipToPractice();
    const lesson = curriculumLessonById("number-lines") as CurriculumLesson;
    // Step 1 with minimum keys skips step 2 -> step 3.
    press(lesson.exercises[0].reference);
    expect(screen.getByTestId("learn-step").textContent).toContain("3");
    // Step 3 finishes the lesson and unlocks the kind.
    press(lesson.exercises[2].reference);
    expect(screen.getByTestId("learn-done")).toBeTruthy();
    expect(loadUnlocked(store)).toEqual(["number-lines"]);
    expect(loadVimEditSettings(store).level).toBe(1);
    fireEvent.click(screen.getByRole("button", { name: "Voltar à trilha" }));
    const doneBtn = screen.getByRole("button", {
      name: new RegExp(lessonFor("number-lines").title),
    });
    expect(doneBtn.textContent).toBe("Refazer");
    expect(doneBtn.closest(".learn-task")?.textContent).toContain("✓");
    expect(doneBtn.getAttribute("aria-label")).toBe(`${lessonFor("number-lines").title} — feito`);
  });

  it("the exercise can be done again with another approach and still ends the same", () => {
    const store = setup();
    open("array-initializer");
    skipToPractice();
    const lesson = curriculumLessonById("array-initializer") as CurriculumLesson;
    press(lesson.exercises[0].reference);
    press(lesson.exercises[2].reference);
    expect(loadUnlocked(store)).toEqual(["array-initializer"]);
  });

  it("the unlocked kinds are still there after the screen is opened again", () => {
    const store = setup();
    open("number-lines");
    skipToPractice();
    const lesson = curriculumLessonById("number-lines") as CurriculumLesson;
    press(lesson.exercises[0].reference);
    press(lesson.exercises[2].reference);
    expect(JSON.parse(store.getItem(VIM_LEARN_KEY) as string)).toEqual({
      version: 2,
      completed: ["number-lines"],
    });
  });

  it("Lições goes back from a lesson to the list and hides tabs and units while inside a lesson", () => {
    setup();
    expect(screen.getByRole("navigation", { name: "Vim" })).toBeTruthy();
    expect(screen.getByRole("region", { name: "Trilha" })).toBeTruthy();
    open("number-lines");
    expect(screen.queryByRole("navigation", { name: "Vim" })).toBeNull();
    expect(screen.queryByRole("region", { name: "Trilha" })).toBeNull();
    expect(
      screen.getByRole("heading", { level: 2, name: lessonFor("number-lines").title }),
    ).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Voltar à trilha" }));
    expect(screen.queryByTestId("learn-explanation")).toBeNull();
    expect(screen.getByRole("navigation", { name: "Vim" })).toBeTruthy();
    expect(screen.getByRole("region", { name: "Trilha" })).toBeTruthy();
  });
});

describe("VimScreen Learn mode controls", () => {
  it("the tree goes from Aprender to the other drills and is saved", () => {
    const store = openFromTree(memoryStore(), "Aprender");
    fireEvent.click(screen.getByRole("radio", { name: "Edição" }));
    expect(screen.getByRole("radio", { name: "Todos" })).toBeTruthy();
    expect(loadVimEditSettings(store).drill).toBe("edit");
    fireEvent.click(screen.getByRole("radio", { name: "Movimento" }));
    expect(loadVimEditSettings(store).drill).toBe("motion");
  });

  it("keys typed as text, like composed or pasted ones, reach the exercise", () => {
    setup();
    open("number-lines");
    skipToPractice();
    const keys = parseKeys(exerciseFor(lessonFor("number-lines")).reference);
    fireEvent.change(box(), { target: { value: "qa\n" } });
    expect(screen.getByTestId("learn-next-key").textContent).toBe(keys[2]);
    box().value = "yy";
    fireEvent.compositionEnd(box());
    expect(screen.getByTestId("learn-next-key").textContent).toBe(keys[4]);
  });

  it("keys that are still being composed wait for the composition to end", () => {
    setup();
    open("number-lines");
    skipToPractice();
    const keys = parseKeys(exerciseFor(lessonFor("number-lines")).reference);
    fireEvent.input(box(), { target: { value: "q" }, isComposing: true });
    fireEvent.keyDown(box(), { key: "q", isComposing: true });
    expect(screen.getByTestId("learn-next-key").textContent).toBe(keys[0]);
  });

  it("a click on the buffer focuses the key box again", () => {
    setup();
    open("number-lines");
    skipToPractice();
    box().blur();
    fireEvent.click(screen.getByTestId("vim-code"));
    expect(document.activeElement).toBe(box());
  });

  it("a dead key is left to the composition and moves nothing", () => {
    setup();
    open("number-lines");
    skipToPractice();
    const keys = parseKeys(exerciseFor(lessonFor("number-lines")).reference);
    fireEvent.keyDown(box(), { key: "Dead" });
    expect(screen.getByTestId("learn-next-key").textContent).toBe(keys[0]);
  });

  it("Recomeçar exercício puts the buffer and the highlight back", () => {
    setup();
    open("number-lines");
    skipToPractice();
    const edit = exerciseFor(lessonFor("number-lines"));
    const keys = parseKeys(edit.reference);
    press("qa");
    expect(screen.getByTestId("vim-status").textContent).toContain("gravando @a");
    fireEvent.click(screen.getByRole("button", { name: "Recomeçar exercício" }));
    expect(screen.getByTestId("learn-next-key").textContent).toBe(keys[0]);
    expect(screen.getByTestId("vim-status").textContent).not.toContain("gravando");
    expect(screen.getByTestId("vim-code").textContent).toBe(edit.lines.join("\n"));
  });

  it("keys after the exercise is done change nothing", () => {
    setup();
    open("number-lines");
    skipToPractice();
    const lesson = curriculumLessonById("number-lines") as CurriculumLesson;
    press(lesson.exercises[0].reference);
    press(lesson.exercises[2].reference);
    const before = screen.getByTestId("learn-done").textContent;
    fireEvent.keyDown(document.body, { key: "d" });
    fireEvent.keyDown(document.body, { key: "d" });
    // T141: the exercise gave way to the result card, which keeps its numbers.
    expect(screen.queryByTestId("vim-code")).toBeNull();
    expect(screen.getByTestId("learn-done").textContent).toBe(before);
  });

  it("a lesson already done says so", () => {
    const store = memoryStore();
    unlockKind(store, "number-lines");
    setup(store);
    open("number-lines");
    expect(screen.getByTestId("learn-was-done")).toBeTruthy();
  });

  it("Tocar after the end plays the example again", () => {
    setup();
    open("number-lines");
    nextStage();
    play();
    const keys = parseKeys(lessonFor("number-lines").example.keys);
    advance(STEP_MS * (keys.length + 2));
    expect(screen.getByTestId("learn-keys").textContent).toBe(formatKeys(keys));
    fireEvent.click(screen.getByRole("button", { name: "Tocar" }));
    expect(screen.getByTestId("learn-keys").textContent).toBe("");
    advance(STEP_MS);
    expect(screen.getByTestId("learn-keys").textContent).toBe(keys[0]);
  });
});

describe("VimScreen Learn curriculum (T20 AC-3..AC-6)", () => {
  it("lists all 15 units with nova, em andamento and concluída statuses and lets any lesson open", () => {
    const store = memoryStore();
    const u1 = UNITS[0]!;
    const u2 = UNITS[1]!;
    for (const lesson of u1.lessons) completeLesson(store, lesson.id);
    completeLesson(store, u2.lessons[0]!.id);
    setup(store);

    const track = screen.getByRole("region", { name: "Trilha" });
    const band = (unit: (typeof UNITS)[number]) =>
      within(track).getByRole("listitem", { name: `${String(unit.number)}. ${unit.title}` });
    expect(band(u1).getAttribute("data-status")).toBe("done");
    expect(band(u2).getAttribute("data-status")).toBe("current");
    expect(band(UNITS[2]!).getAttribute("data-status")).toBe("available");
    expect(band(u2).textContent).toContain(`1/${String(u2.lessons.length)} concluídas`);
    expect(band(UNITS[2]!).textContent).toContain(
      `0/${String(UNITS[2]!.lessons.length)} concluídas`,
    );

    // Any lesson is unlocked and can be opened directly.
    const lastLesson = UNITS[14]!.lessons[3]!;
    fireEvent.click(screen.getByRole("button", { name: new RegExp(lastLesson.title) }));
    expect(screen.getByTestId("learn-explanation").textContent).toBe(lastLesson.explanation);
  });

  it("Enter opens the next uncompleted lesson", () => {
    const store = memoryStore();
    completeLesson(store, UNITS[0]!.lessons[0]!.id);
    setup(store);
    // Enter on a button control does not intercept it.
    const firstBtn = screen.getByRole("button", { name: new RegExp(UNITS[0]!.lessons[0]!.title) });
    fireEvent.keyDown(firstBtn, { key: "Enter" });
    expect(screen.queryByTestId("learn-explanation")).toBeNull();
    fireEvent.keyDown(window, { key: "Enter" });
    expect(screen.getByTestId("learn-explanation").textContent).toBe(
      UNITS[0]!.lessons[1]!.explanation,
    );
  });

  it("extra keys on step 1 advance to step 2 with commands only, then step 3 without help", () => {
    const store = setup();
    const lesson = curriculumLessonById("motion-hjkl") as CurriculumLesson;
    fireEvent.click(screen.getByRole("button", { name: new RegExp(lesson.title) }));
    skipToPractice();

    // Step 1: reference visible. Type an extra no-op key before the reference.
    expect(screen.getByTestId("learn-reference")).toBeTruthy();
    press("h" + lesson.exercises[0].reference);

    // Step 2: no reference, lesson commands hint visible.
    expect(screen.queryByTestId("learn-reference")).toBeNull();
    expect(screen.getByTestId("learn-step").textContent).toContain("2");
    expect(screen.getByTestId("learn-exercise-commands")).toBeTruthy();

    // Extra key on step 2 advances to step 3 (no help).
    press("j" + lesson.exercises[1].reference);
    expect(screen.queryByTestId("learn-reference")).toBeNull();
    expect(screen.queryByTestId("learn-exercise-commands")).toBeNull();
    expect(screen.getByTestId("learn-step").textContent).toContain("3");

    // Finish step 3 -> completed.
    press(lesson.exercises[2].reference);
    expect(screen.getByTestId("learn-done")).toBeTruthy();
    expect(loadCompleted(store)).toContain("motion-hjkl");
  });

  it("Treinar opens Motion at the lesson level after completing a motion lesson", () => {
    const store = openFromTree(memoryStore(), "Aprender");
    const lesson = curriculumLessonById("motion-wbe") as CurriculumLesson;
    fireEvent.click(screen.getByRole("button", { name: new RegExp(lesson.title) }));
    skipToPractice();
    press(lesson.exercises[0].reference);
    press(lesson.exercises[2].reference);
    fireEvent.click(screen.getByRole("button", { name: "Treinar" }));
    expect(screen.getByRole("heading", { level: 1, name: "Vim" })).toBeTruthy();
    expect(
      within(screen.getByRole("navigation", { name: "Vim" }))
        .getByRole("button", { name: "Movimento" })
        .getAttribute("aria-pressed"),
    ).toBe("true");
    expect(loadVimSettings(store).level).toBe(2);
  });

  it("Treinar opens Edit in focused lesson practice without changing saved level or recording history", () => {
    const store = memoryStore({
      [VIM_EDIT_SETTINGS_KEY]: JSON.stringify({ drill: "learn", durationS: 60, level: 4 }),
    });
    render(<App clock={clock} store={store} newSeed={() => 21} />);
    fireEvent.click(screen.getByRole("radio", { name: "Aprender" }));
    const lesson = curriculumLessonById("edit-line-ops") as CurriculumLesson;
    fireEvent.click(screen.getByRole("button", { name: new RegExp(lesson.title) }));
    skipToPractice();
    press(lesson.exercises[0].reference);
    press(lesson.exercises[2].reference);
    fireEvent.click(screen.getByRole("button", { name: "Treinar" }));

    expect(screen.getByRole("heading", { level: 1, name: "Vim" })).toBeTruthy();
    expect(
      within(screen.getByRole("navigation", { name: "Vim" }))
        .getByRole("button", { name: "Edição" })
        .getAttribute("aria-pressed"),
    ).toBe("true");
    expect(screen.getByTestId("vim-practice-focus").textContent).toContain(
      `Praticando: ${lesson.title}`,
    );
    expect(screen.getByRole("button", { name: "Voltar aos níveis" })).toBeTruthy();
    expect(screen.queryByRole("radiogroup", { name: "Nível" })).toBeNull();
    expect(loadVimEditSettings(store).level).toBe(4);

    expect(lesson.practice.drill).toBe("edit");
    if (lesson.practice.drill === "edit") {
      fireEvent.click(screen.getByRole("button", { name: "Começar" }));
      const first = generateEdit(21, 0, lesson.practice.kinds);
      expect(screen.getByTestId("vim-after").dataset["reference"]).toBe(first.reference);
      press(first.reference);
      act(() => {
        clock.advance(61_000);
        vi.advanceTimersByTime(61_000);
      });
      expect(loadVimEditResults(store)).toEqual([]);
      expect(loadEvents(store).filter((e) => e.drill === "vim.edit")).toEqual([]);
    }
  });

  it("command button in Motion and Edit commands panels opens the command lesson", () => {
    const store = openFromTree(memoryStore(), "Movimento");
    const motionCmds = screen.getByRole<HTMLDetailsElement>("group", {
      name: "Comandos deste nível",
    });
    fireEvent.click(motionCmds.querySelector("summary")!);
    const firstLink = motionCmds.querySelector<HTMLButtonElement>("button.cmd");
    expect(firstLink).not.toBeNull();
    fireEvent.click(firstLink!);
    expect(screen.queryByRole("navigation", { name: "Vim" })).toBeNull();
    expect(screen.getByTestId("learn-explanation").textContent).toBe(
      curriculumLessonById("motion-hjkl")?.explanation,
    );
    fireEvent.click(screen.getByRole("button", { name: "Voltar à trilha" }));
    expect(screen.getByRole("heading", { level: 1, name: "Vim" })).toBeTruthy();

    // Now test from Edição panel.
    fireEvent.click(screen.getByRole("radio", { name: "Edição" }));
    const editCmds = screen.getByRole<HTMLDetailsElement>("group", { name: "Comandos" });
    fireEvent.click(editCmds.querySelector("summary")!);
    const editLinks = editCmds.querySelectorAll<HTMLButtonElement>("button.cmd");
    expect(editLinks.length).toBeGreaterThan(0);
    fireEvent.click(editLinks[0]!);
    expect(screen.queryByRole("navigation", { name: "Vim" })).toBeNull();
    expect(screen.getByTestId("learn-explanation")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Voltar à trilha" }));
    expect(screen.getByRole("heading", { level: 1, name: "Vim" })).toBeTruthy();
    expect(loadVimEditSettings(store).drill).toBe("learn");
  });

  it("read-only mode on touch screens shows explanation and example without exercise", () => {
    const store = memoryStore({
      [VIM_EDIT_SETTINGS_KEY]: JSON.stringify({ drill: "learn", durationS: 60 }),
    });
    render(<VimScreen clock={clock} store={store} newSeed={() => 21} onBack={vi.fn()} readOnly />);
    const lesson = UNITS[0]!.lessons[0]!;
    fireEvent.click(screen.getByRole("button", { name: new RegExp(lesson.title) }));
    expect(screen.getByTestId("learn-explanation").textContent).toBe(lesson.explanation);
    expect(screen.getByTestId("learn-readonly-notice")).toBeTruthy();
    nextStage();
    expect(screen.getByTestId("learn-buffer")).toBeTruthy();
    expect(screen.queryByRole("textbox", { name: "Teclas do Vim" })).toBeNull();
  });

  it("cmdline handles Escape, Backspace, unknown commands and :q in motion and edit exercises", () => {
    setup();
    // Motion exercise cmdline branches
    fireEvent.click(screen.getByRole("button", { name: /Mover com h j k l/ }));
    skipToPractice();
    press(":a<BS><BS>");
    expect(screen.getByTestId("vim-status").textContent).toContain("NORMAL");
    press(":w<Esc>");
    expect(screen.getByTestId("vim-status").textContent).toContain("NORMAL");
    press(":w<CR>");
    expect(screen.getByTestId("vim-status").textContent).toContain("NORMAL");
    press(":q<CR>");
    expect(screen.queryByTestId("learn-explanation")).toBeNull();

    // Edit exercise :q exit
    open("number-lines");
    skipToPractice();
    press(":q");
    expect(screen.getByTestId("vim-status").textContent).toBe(":q");
    press("<CR>");
    expect(screen.queryByTestId("learn-explanation")).toBeNull();
  });
});

describe("lesson steps (T77 AC-1)", () => {
  it("lesson opens on Entender with only the explanation mounted", () => {
    setup();
    open("number-lines");

    expect(screen.getByTestId("lesson-stage").textContent).toBe("Etapa 1 de 3 · Entender");
    const steps = screen.getByRole("group", { name: "Etapas" });
    expect(steps.querySelector('[aria-current="step"]')?.textContent).toBe("1/3 Entender");
    expect(steps.querySelectorAll('[aria-current="step"]')).toHaveLength(1);
    expect(screen.getByTestId("learn-explanation")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Próximo passo" })).toBeNull();
    expect(screen.queryByTestId("learn-step")).toBeNull();
    expect(screen.queryByRole("button", { name: "Etapa anterior" })).toBeNull();
  });

  it("Próxima etapa moves to Ver and Etapa anterior goes back", () => {
    setup();
    open("number-lines");

    nextStage();
    expect(screen.getByTestId("lesson-stage").textContent).toBe("Etapa 2 de 3 · Ver");
    expect(screen.queryByTestId("learn-explanation")).toBeNull();
    expect(screen.getByTestId("learn-example-step")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Etapa anterior" }));
    expect(screen.getByTestId("lesson-stage").textContent).toBe("Etapa 1 de 3 · Entender");
  });

  it("Pular para Praticar jumps to the exercise", () => {
    setup();
    open("number-lines");

    skipToPractice();
    expect(screen.getByTestId("lesson-stage").textContent).toBe("Etapa 3 de 3 · Praticar");
    expect(screen.getByTestId("learn-step")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Próxima etapa" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Pular para Praticar" })).toBeNull();
  });

  it("completed lesson opens on Praticar", () => {
    const store = memoryStore();
    completeLesson(store, "number-lines");
    setup(store);

    open("number-lines");
    expect(screen.getByTestId("lesson-stage").textContent).toBe("Etapa 3 de 3 · Praticar");
  });
});

describe("Ver step (T77 AC-2)", () => {
  const last = () => exampleFrames(lessonFor("number-lines")).length - 1;

  function openVer() {
    setup();
    open("number-lines");
    nextStage();
  }

  it("Ver starts paused on the first frame", () => {
    openVer();

    advance(10_000);
    expect(screen.getByTestId("learn-example-step").textContent).toBe(`Passo 0 de ${last()}`);
    expect(screen.getByTestId("learn-keys").textContent).toBe("");
    expect(screen.queryByTestId("learn-typed")).toBeNull();
  });

  it("Próximo passo advances one key and shows what changed", () => {
    openVer();
    const keys = parseKeys(lessonFor("number-lines").example.keys);

    fireEvent.click(screen.getByRole("button", { name: "Próximo passo" }));
    expect(screen.getByTestId("learn-example-step").textContent).toBe(`Passo 1 de ${last()}`);
    expect(screen.getByTestId("learn-keys").textContent).toBe(keys[0]);
    expect(screen.getByTestId("learn-typed").textContent).toBe(
      `Você digitou ${formatKeys([keys[0] as string])}.`,
    );
    expect(screen.getByTestId("learn-changed").textContent).toMatch(/^(Mudou: .+\.|Nada mudou\.)$/);
  });

  it("Passo anterior goes back one key", () => {
    openVer();

    fireEvent.click(screen.getByRole("button", { name: "Próximo passo" }));
    fireEvent.click(screen.getByRole("button", { name: "Próximo passo" }));
    fireEvent.click(screen.getByRole("button", { name: "Passo anterior" }));
    expect(screen.getByTestId("learn-example-step").textContent).toBe(`Passo 1 de ${last()}`);
    fireEvent.click(screen.getByRole("button", { name: "Passo anterior" }));
    fireEvent.click(screen.getByRole("button", { name: "Passo anterior" }));
    expect(screen.getByTestId("learn-example-step").textContent).toBe(`Passo 0 de ${last()}`);
    expect(screen.queryByTestId("learn-changed")).toBeNull();
  });

  it("Tocar plays the example to the end", () => {
    openVer();
    const lesson = lessonFor("number-lines");

    play();
    expect(screen.getByRole("button", { name: "Pausar" })).toBeTruthy();
    advance(STEP_MS * (last() + 2));
    expect(screen.getByTestId("learn-example-step").textContent).toBe(
      `Passo ${last()} de ${last()}`,
    );
    expect(screen.getByTestId("learn-buffer").textContent).toBe(lesson.example.after.join("\n"));
    expect(screen.queryByRole("button", { name: "Pausar" })).toBeNull();
    expect(screen.getByRole("button", { name: "Tocar" })).toBeTruthy();
  });
});
