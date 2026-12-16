// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { manualClock } from "../../core/clock";
import { GDB_LESSONS, GDB_UNITS } from "../../gdb/curriculum";
import { REGEX_LESSONS, REGEX_UNITS } from "../../regex/curriculum";
import { SHELL_LESSONS, SHELL_UNITS } from "../../shell/curriculum";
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
      expect(screen.getByRole("button", { name: "Lições" })).toBeTruthy();
    });

    it(`${mod.name} plain Enter on the track opens the next lesson like Continuar`, () => {
      render(<App clock={manualClock()} store={memoryStore()} newSeed={() => 11} />);
      fireEvent.click(screen.getByRole("radio", { name: mod.radio }));

      fireEvent.keyDown(document.body, { key: "Enter" });

      expect(screen.queryByRole("region", { name: "Trilha" })).toBeNull();
    });
  }
});
