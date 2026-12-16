// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { manualClock } from "../../core/clock";
import { GDB_LESSONS, GDB_UNITS } from "../../gdb/curriculum";
import { REGEX_LESSONS, REGEX_UNITS } from "../../regex/curriculum";
import { SHELL_LESSONS, SHELL_UNITS } from "../../shell/curriculum";
import { REGEX_DIALECT_LABELS } from "../../regex/compile";
import { memoryStore, type KeyValueStore } from "../../storage/history";
import { saveGdbCompleted } from "../../storage/gdb-learn";
import { saveRegexCompleted } from "../../storage/regex-learn";
import { saveShellCompleted } from "../../storage/shell-learn";
import { saveCompleted } from "../../storage/vim-learn";
import { UNITS, curriculumLessonById } from "../../vim/curriculum";
import { parseKeys } from "../../vim/keys";
import { EXECUTABLE_PROGRAM_IDS } from "../../gdb/session";
import { App } from "../App";

// T139 AC-4: the four curriculum modules share the CurriculumTrack look.

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const MODULES = [
  { name: "Vim", radio: "Aprender", units: UNITS, lessons: UNITS.flatMap((u) => u.lessons) },
  { name: "GDB", radio: "Aprender (GDB)", units: GDB_UNITS, lessons: GDB_LESSONS },
  { name: "Shell", radio: "Aprender (Shell)", units: SHELL_UNITS, lessons: SHELL_LESSONS },
  { name: "Regex", radio: "Aprender (Regex)", units: REGEX_UNITS, lessons: REGEX_LESSONS },
] as const;

describe("T139 AC-4: Aprender of Vim, GDB, Shell and Regex share the track", () => {
  for (const mod of MODULES) {
    it(`${mod.name} shows the Trilha region, Continuar and one band per unit`, () => {
      render(<App clock={manualClock()} store={memoryStore()} newSeed={() => 11} />);
      fireEvent.click(screen.getByRole("radio", { name: mod.radio }));

      const region = screen.getByRole("region", { name: "Trilha" });
      expect(within(region).getAllByRole("listitem", { name: /^\d+\. / })).toHaveLength(
        mod.units.length,
      );
      expect(screen.getByRole("button", { name: "Continuar" }).className).toContain("btn-primary");
      expect(screen.getByText(`0/${String(mod.lessons.length)} lições feitas`)).toBeTruthy();
      expect(document.querySelector(".unit-card, .lesson-card, .vim-units")).toBeNull();
      expect(screen.queryByRole("list", { name: "Unidades" })).toBeNull();
    });

    it(`${mod.name} Continuar opens the first lesson and hides the track`, () => {
      render(<App clock={manualClock()} store={memoryStore()} newSeed={() => 11} />);
      fireEvent.click(screen.getByRole("radio", { name: mod.radio }));

      fireEvent.click(screen.getByRole("button", { name: "Continuar" }));

      expect(screen.queryByRole("region", { name: "Trilha" })).toBeNull();
      expect(screen.getByRole("button", { name: "Voltar à trilha" })).toBeTruthy();
    });

    it(`${mod.name} plain Enter on the track opens the next lesson like Continuar`, () => {
      render(<App clock={manualClock()} store={memoryStore()} newSeed={() => 11} />);
      fireEvent.click(screen.getByRole("radio", { name: mod.radio }));

      fireEvent.keyDown(document.body, { key: "Enter" });

      expect(screen.queryByRole("region", { name: "Trilha" })).toBeNull();
    });
  }
});

// T140 AC-1, AC-4: the four modules share the lesson frame and the common Button.

function openFirstLesson(radio: string): void {
  render(<App clock={manualClock()} store={memoryStore()} newSeed={() => 11} />);
  fireEvent.click(screen.getByRole("radio", { name: radio }));
  fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
}

const lessonButtons = (): HTMLElement[] =>
  Array.from(document.querySelectorAll<HTMLElement>(".lesson-frame button"));

describe("T140 AC-1: Vim, GDB, Shell and Regex lessons use the lesson frame", () => {
  for (const mod of MODULES) {
    it(`${mod.name} lesson uses the frame with Voltar à trilha and no Lições button`, () => {
      openFirstLesson(mod.radio);

      const frame = document.querySelector(".lesson-frame");
      expect(frame).not.toBeNull();
      expect(frame?.classList.contains("card")).toBe(true);
      expect(frame?.querySelector("h2")?.textContent).toBe(mod.lessons[0]!.title);
      expect(screen.getByRole("button", { name: "Voltar à trilha" })).toBeTruthy();
      expect(screen.queryByRole("button", { name: "Lições" })).toBeNull();
      expect(screen.getByRole("group", { name: "Etapas" })).toBeTruthy();
    });

    it(`${mod.name} Voltar à trilha returns to the track`, () => {
      openFirstLesson(mod.radio);

      fireEvent.click(screen.getByRole("button", { name: "Voltar à trilha" }));

      expect(screen.getByRole("region", { name: "Trilha" })).toBeTruthy();
      expect(document.querySelector(".lesson-frame")).toBeNull();
    });
  }

  it("Regex lesson shows the dialect tag next to the title", () => {
    openFirstLesson("Aprender (Regex)");

    const first = REGEX_LESSONS[0]!;
    expect(
      within(document.querySelector<HTMLElement>(".lesson-frame")!).getByText(
        REGEX_DIALECT_LABELS[first.dialect],
      ),
    ).toBeTruthy();
  });
});

describe("T140 AC-4: every lesson button is the common Button", () => {
  for (const mod of MODULES) {
    it(`${mod.name} lesson has no plain <button> in any step`, () => {
      openFirstLesson(mod.radio);

      for (const stage of ["1/3 Entender", "2/3 Ver", "3/3 Praticar"]) {
        fireEvent.click(screen.getByRole("button", { name: stage }));
        const buttons = lessonButtons();
        expect(buttons.length).toBeGreaterThan(0);
        for (const b of buttons) expect(b.classList.contains("btn"), b.outerHTML).toBe(true);
      }
    });
  }

  it("no LearnDrill or LessonSteps source writes a bare <button> element", () => {
    const files = [
      "src/ui/vim/LearnDrill.tsx",
      "src/ui/gdb/LearnDrill.tsx",
      "src/ui/shell-drill/LearnDrill.tsx",
      "src/ui/regex/LearnDrill.tsx",
      "src/ui/learn/LessonSteps.tsx",
    ];
    for (const f of files) expect(readFileSync(f, "utf8"), f).not.toMatch(/<button[\s>]/);
  });
});

// T141 AC-1..AC-6: progress bar, result card, Enter and Esc in the four lessons.

type SaveFn = (store: KeyValueStore, ids: readonly string[]) => void;

const SAVE: Readonly<Record<string, SaveFn>> = {
  Vim: saveCompleted,
  GDB: saveGdbCompleted,
  Shell: saveShellCompleted,
  Regex: saveRegexCompleted,
};

function openLessonAt(mod: (typeof MODULES)[number], index: number, store = memoryStore()): void {
  render(<App clock={manualClock()} store={store} newSeed={() => 11} />);
  fireEvent.click(screen.getByRole("radio", { name: mod.radio }));
  const title = mod.lessons[index]!.title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  fireEvent.click(screen.getByRole("button", { name: new RegExp(title) }));
}

const practice = (): void => {
  fireEvent.click(screen.getByRole("button", { name: "Pular para Praticar" }));
};

const vimBox = (): HTMLElement => screen.getByRole("textbox", { name: "Teclas do Vim" });

function vimPress(keys: string): void {
  for (const key of parseKeys(keys)) {
    const named = { "<CR>": "Enter", "<Esc>": "Escape", "<BS>": "Backspace" }[key];
    const ctrl = /^<C-(.)>$/.exec(key);
    if (ctrl !== null) fireEvent.keyDown(vimBox(), { key: ctrl[1], ctrlKey: true });
    else fireEvent.keyDown(vimBox(), { key: named ?? key });
  }
}

/** Types the canonical answer of exercise `i` (0-based) of lesson `index`. */
function answer(mod: (typeof MODULES)[number], index: number, i: number): void {
  const lesson = mod.lessons[index]!;
  if (mod.name === "Vim") {
    vimPress(curriculumLessonById(lesson.id)!.exercises[i as 0 | 1 | 2].reference);
    return;
  }
  const ex = (lesson as unknown as { exercises: readonly Record<string, unknown>[] }).exercises[i]!;
  if (mod.name === "Regex") {
    if (ex["kind"] === "casar" || ex["kind"] === "extrair" || ex["kind"] === "trocar") {
      const re = screen.getByRole<HTMLInputElement>("textbox", { name: "Expressão regular" });
      fireEvent.change(re, { target: { value: ex["canonical"] } });
      if (ex["kind"] === "trocar") {
        const repl = screen.getByRole<HTMLInputElement>("textbox", { name: "Substituição" });
        fireEvent.change(repl, { target: { value: ex["canonicalReplacement"] } });
        fireEvent.keyDown(repl, { key: "Enter" });
      } else fireEvent.keyDown(re, { key: "Enter" });
    } else {
      const boxes = screen.getAllByRole<HTMLInputElement>("checkbox", { name: /Linha \d/ });
      (ex["expected"] as boolean[]).forEach((on, k) => {
        if (on && boxes[k] !== undefined) fireEvent.click(boxes[k]);
      });
      fireEvent.click(screen.getByRole("button", { name: "Conferir" }));
    }
    return;
  }
  const field = screen.getByRole<HTMLInputElement>("textbox", {
    name: mod.name === "GDB" ? "Comando gdb" : "Comando bash",
  });
  fireEvent.change(field, { target: { value: ex["canonical"] } });
  fireEvent.keyDown(field, { key: "Enter" });
}

/** One wrong attempt (not for Vim, which has none). */
function miss(mod: (typeof MODULES)[number]): void {
  if (mod.name === "Regex") {
    const boxes = screen.queryAllByRole<HTMLInputElement>("checkbox", { name: /Linha \d/ });
    if (boxes.length > 0) {
      fireEvent.click(screen.getByRole("button", { name: "Conferir" }));
      return;
    }
    const re = screen.getByRole<HTMLInputElement>("textbox", { name: "Expressão regular" });
    fireEvent.change(re, { target: { value: "^zzzq$" } });
    fireEvent.keyDown(re, { key: "Enter" });
    return;
  }
  const field = screen.getByRole<HTMLInputElement>("textbox", {
    name: mod.name === "GDB" ? "Comando gdb" : "Comando bash",
  });
  fireEvent.change(field, { target: { value: "zzz" } });
  fireEvent.keyDown(field, { key: "Enter" });
}

/** Opens lesson 1 in Praticar and finishes it at the first try (2 exercises). */
function finishFirstTry(mod: (typeof MODULES)[number], store = memoryStore()): void {
  openLessonAt(mod, 0, store);
  practice();
  answer(mod, 0, 0);
  answer(mod, 0, 2);
}

const bar = (): string => screen.getByTestId("round-bar").textContent ?? "";
const pairs = (): string[] =>
  Array.from(screen.getByTestId("learn-done").querySelectorAll("dd")).map(
    (n) => n.textContent ?? "",
  );
const SECOND = [MODULES[1], MODULES[2], MODULES[3]] as const;

describe("T141 AC-1: the RoundBar shows the progress in Praticar", () => {
  for (const mod of MODULES) {
    it(`${mod.name} Praticar shows exercício 1/3 and no bar in Entender`, () => {
      openLessonAt(mod, 0);
      expect(screen.queryByTestId("round-bar")).toBeNull();

      practice();

      expect(bar()).toMatch(/exercício\s*1\/3/);
    });
  }

  for (const mod of SECOND) {
    it(`${mod.name} bar counts wrong attempts as erros across exercises`, () => {
      openLessonAt(mod, 0);
      practice();
      expect(bar()).toMatch(/erros\s*0/);

      miss(mod);
      expect(bar()).toMatch(/erros\s*1/);
      answer(mod, 0, 0);
      expect(bar()).toMatch(/exercício\s*2\/3/);
      miss(mod);
      answer(mod, 0, 1);

      expect(bar()).toMatch(/exercício\s*3\/3/);
      expect(bar()).toMatch(/erros\s*2/);
    });
  }

  it("Vim bar shows teclas typed in the current exercise instead of erros", () => {
    openLessonAt(MODULES[0], 0);
    practice();
    expect(bar()).toMatch(/teclas\s*0/);
    expect(bar()).not.toMatch(/erros/);

    vimPress("z");

    expect(bar()).toMatch(/teclas\s*1/);
  });
});

describe("T141 AC-2: the result card replaces the exercise", () => {
  for (const mod of MODULES) {
    it(`${mod.name} finishing at the first try shows Lição concluída with 2 exercícios`, () => {
      finishFirstTry(mod);

      const card = screen.getByTestId("learn-done");
      expect(card.querySelector("h2")?.textContent).toBe("Lição concluída");
      expect(screen.queryByTestId("learn-step")).toBeNull();
      expect(screen.queryByRole("textbox", { name: /Teclas do Vim|Comando|Expressão/ })).toBeNull();
      expect(pairs()[0]).toBe("2");
      expect(screen.queryByTestId("round-bar")).toBeNull();
    });
  }

  it("Vim result sums the keys typed in the finished exercises under Teclas", () => {
    finishFirstTry(MODULES[0]);

    const lesson = curriculumLessonById(MODULES[0].lessons[0]!.id)!;
    const expected =
      parseKeys(lesson.exercises[0].reference).length +
      parseKeys(lesson.exercises[2].reference).length;
    const terms = Array.from(screen.getByTestId("learn-done").querySelectorAll("dt")).map(
      (n) => n.textContent,
    );
    expect(terms).toEqual(["Exercícios", "Teclas"]);
    expect(pairs()[1]).toBe(String(expected));
  });

  for (const mod of SECOND) {
    it(`${mod.name} result counts 3 exercícios and the wrong attempts under Erros`, () => {
      openLessonAt(mod, 0);
      practice();
      miss(mod);
      answer(mod, 0, 0);
      miss(mod);
      answer(mod, 0, 1);
      answer(mod, 0, 2);

      expect(pairs()).toEqual(["3", "2"]);
    });
  }

  it("typing after the end changes nothing in the Vim result", () => {
    finishFirstTry(MODULES[0]);

    fireEvent.keyDown(document.body, { key: "x" });

    expect(pairs()[0]).toBe("2");
    expect(screen.getByTestId("learn-done")).toBeTruthy();
  });

  it("characters left over in the event that ends the Vim lesson are not counted", () => {
    openLessonAt(MODULES[0], 0);
    practice();
    answer(MODULES[0], 0, 0);
    const lesson = curriculumLessonById(MODULES[0].lessons[0]!.id)!;
    const last = lesson.exercises[2].reference;

    fireEvent.change(vimBox(), { target: { value: `${last}xx` } });

    const expected = parseKeys(lesson.exercises[0].reference).length + parseKeys(last).length;
    expect(pairs()).toEqual(["2", String(expected)]);
  });

  it("GDB keeps the output of the last command below the card", () => {
    const executable = GDB_LESSONS.findIndex(
      (l) =>
        l.exercises[0].mode !== "output" &&
        l.exercises[2].mode !== "output" &&
        EXECUTABLE_PROGRAM_IDS.includes(l.exercises[2].programId),
    );
    expect(executable).toBeGreaterThanOrEqual(0);
    openLessonAt(MODULES[1], executable);
    practice();

    answer(MODULES[1], executable, 0);
    answer(MODULES[1], executable, 2);

    expect(screen.getByTestId("learn-done")).toBeTruthy();
    const out = screen.getByTestId("learn-run-output");
    expect(out.textContent?.length).toBeGreaterThan(0);
    expect(screen.getByTestId("learn-done").contains(out)).toBe(false);
  });
});

describe("T141 AC-3: result actions", () => {
  for (const mod of MODULES) {
    it(`${mod.name} Próxima lição opens the next lesson in Entender`, () => {
      finishFirstTry(mod);
      const next = screen.getByRole("button", { name: "Próxima lição" });
      expect(next.className).toContain("btn-primary");

      fireEvent.click(next);

      expect(document.querySelector(".lesson-frame h2")?.textContent).toBe(mod.lessons[1]!.title);
      expect(screen.queryByTestId("learn-done")).toBeNull();
      expect(
        screen.getByRole("button", { name: "1/3 Entender" }).getAttribute("aria-current"),
      ).toBe("step");
    });

    it(`${mod.name} Refazer goes back to exercício 1 with zeroed counters`, () => {
      finishFirstTry(mod);

      fireEvent.click(screen.getByRole("button", { name: "Refazer" }));

      expect(screen.queryByTestId("learn-done")).toBeNull();
      expect(bar()).toMatch(/exercício\s*1\/3/);
      if (mod.name === "Vim") expect(bar()).toMatch(/teclas\s*0/);
      else expect(bar()).toMatch(/erros\s*0/);
    });

    it(`${mod.name} Voltar à trilha on the result returns to the track`, () => {
      finishFirstTry(mod);

      fireEvent.click(screen.getByRole("button", { name: "Voltar à trilha" }));

      expect(screen.getByRole("region", { name: "Trilha" })).toBeTruthy();
    });

    it(`${mod.name} on the last open lesson shows Trilha completa and no Próxima lição`, () => {
      const store = memoryStore();
      SAVE[mod.name]!(
        store,
        mod.lessons.slice(1).map((l) => l.id),
      );

      finishFirstTry(mod, store);

      expect(screen.getByText("Trilha completa")).toBeTruthy();
      expect(screen.queryByRole("button", { name: "Próxima lição" })).toBeNull();
    });
  }
});

describe("T141 AC-4: Enter on the result", () => {
  for (const mod of MODULES) {
    it(`${mod.name} plain Enter on the result opens the next lesson`, () => {
      finishFirstTry(mod);

      fireEvent.keyDown(document.body, { key: "Enter" });

      expect(document.querySelector(".lesson-frame h2")?.textContent).toBe(mod.lessons[1]!.title);
    });
  }

  for (const mod of SECOND) {
    it(`${mod.name} the Enter that ends the lesson does not open the next one`, () => {
      finishFirstTry(mod);

      expect(screen.getByTestId("learn-done")).toBeTruthy();
      expect(document.querySelector(".lesson-frame h2")?.textContent).toBe(mod.lessons[0]!.title);
    });
  }

  it("a repeated Enter on the result does not open the next lesson", () => {
    finishFirstTry(MODULES[1]);

    fireEvent.keyDown(document.body, { key: "Enter", repeat: true });

    expect(screen.getByTestId("learn-done")).toBeTruthy();
  });
});

describe("T141 AC-5: Esc goes back to the track", () => {
  for (const mod of MODULES) {
    it(`${mod.name} Esc in Entender, Ver and on the result returns to the track`, () => {
      openLessonAt(mod, 0);
      fireEvent.keyDown(document.body, { key: "Escape" });
      expect(screen.getByRole("region", { name: "Trilha" })).toBeTruthy();

      cleanup();
      openLessonAt(mod, 0);
      fireEvent.click(screen.getByRole("button", { name: "2/3 Ver" }));
      fireEvent.keyDown(document.body, { key: "Escape" });
      expect(screen.getAllByRole("region", { name: "Trilha" }).length).toBeGreaterThan(0);
    });

    it(`${mod.name} Esc on the result returns to the track`, () => {
      finishFirstTry(mod);

      fireEvent.keyDown(document.body, { key: "Escape" });

      expect(screen.getByRole("region", { name: "Trilha" })).toBeTruthy();
    });
  }

  for (const mod of SECOND) {
    it(`${mod.name} Esc in Praticar returns to the track`, () => {
      openLessonAt(mod, 0);
      practice();

      fireEvent.keyDown(document.body, { key: "Escape" });

      expect(screen.getByRole("region", { name: "Trilha" })).toBeTruthy();
    });
  }

  it("Vim Esc inside the exercise stays in the lesson (it is an editor key)", () => {
    openLessonAt(MODULES[0], 0);
    practice();

    fireEvent.keyDown(vimBox(), { key: "Escape" });

    expect(screen.queryByRole("region", { name: "Trilha" })).toBeNull();
    expect(screen.getByTestId("learn-step").textContent).toContain("1");
  });
});

describe("T141 AC-6: a lesson already done opens in Praticar with the notice", () => {
  for (const mod of MODULES) {
    it(`${mod.name} reopening a done lesson shows the notice and Treinar`, () => {
      const store = memoryStore();
      SAVE[mod.name]!(store, [mod.lessons[0]!.id]);

      openLessonAt(mod, 0, store);

      expect(screen.getByTestId("learn-was-done").textContent).toBe("Esta lição já foi concluída.");
      expect(screen.getByRole("button", { name: "Treinar" })).toBeTruthy();
      expect(bar()).toMatch(/exercício\s*1\/3/);
    });
  }
});
