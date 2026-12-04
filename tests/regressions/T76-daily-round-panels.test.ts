// @vitest-environment jsdom
// During a daily workout block the list of blocks (with "Abrir treino"), the
// options and the history stayed on screen above the round; a round should
// show only what is needed to answer (T76 AC-2).
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { manualClock } from "../../src/core/clock";
import type { TrainingEvent } from "../../src/stats/event";
import { DAY_MS } from "../../src/stats/summary";
import { recordEvents } from "../../src/storage/events";
import { memoryStore } from "../../src/storage/history";
import { DailyScreen } from "../../src/ui/DailyScreen";

const NOW = Date.UTC(2026, 11, 1, 12, 0, 0);
const SEED = 7;

// Yesterday's answers, so the daily plan has calculation blocks to list.
const EVENTS: TrainingEvent[] = Array.from({ length: 6 }, (_, i) => ({
  at: NOW - DAY_MS - i * 1000,
  drill: "calc",
  config: "arithmetic-1",
  kc: "arith.add",
  ok: i % 2 === 0,
  timeMs: 2000,
  extra: { seed: 1, i },
}));

function setup() {
  const store = memoryStore();
  recordEvents(store, EVENTS, NOW);
  render(
    createElement(DailyScreen, {
      store,
      clock: manualClock(NOW),
      newSeed: () => SEED,
      onChooseItem: vi.fn(),
    }),
  );
  // Precondition: idle, the screen lists the blocks.
  expect(screen.getAllByRole("button", { name: "Abrir treino" }).length).toBeGreaterThan(0);
}

function expectCleanRound() {
  expect(screen.queryByTestId("daily-blocks")).toBeNull();
  expect(screen.queryByRole("button", { name: "Abrir treino" })).toBeNull();
  expect(screen.queryByRole("combobox", { name: "Modo da semana" })).toBeNull();
  expect(document.querySelector('[data-panel="options"]')).toBeNull();
  expect(document.querySelector('[data-panel="history"]')).toBeNull();
}

describe("regression T76 daily-round-panels", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it("daily calculation block hides the block list, options and history", () => {
    setup();

    fireEvent.click(screen.getByRole("button", { name: "Começar treino do dia" }));

    expect(screen.getByTestId("prompt")).toBeTruthy();
    expectCleanRound();
  });

  it("daily typing block hides the block list, options and history", () => {
    setup();

    fireEvent.click(screen.getByRole("button", { name: "Começar bloco de digitação" }));

    expect(screen.getByTestId("daily-typing-item")).toBeTruthy();
    expectCleanRound();
  });
});
