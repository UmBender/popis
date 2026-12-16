// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { manualClock } from "../../core/clock";
import { GDB_LESSONS, GDB_UNITS } from "../../gdb/curriculum";
import { REGEX_LESSONS, REGEX_UNITS } from "../../regex/curriculum";
import { SHELL_LESSONS, SHELL_UNITS } from "../../shell/curriculum";
import { REGEX_DIALECT_LABELS } from "../../regex/compile";
import { memoryStore } from "../../storage/history";
import { UNITS } from "../../vim/curriculum";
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
