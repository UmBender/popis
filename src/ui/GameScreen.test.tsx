// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { manualClock, type ManualClock } from "../core/clock";
import { DEFAULT_ARITHMETIC, type ArithmeticSettings } from "../gen/arithmetic";
import { memoryStore, SETTINGS_KEY, type KeyValueStore } from "../storage/history";
import { App } from "./App";
import { FLASH_MS } from "./round/flash";
import { leaveHome } from "./testing/leaveHome";

// T76 AC-1/AC-2: the calculation round shows only question, field, time and hits.

/** Always "1 + 1". */
const ONE_PLUS_ONE: ArithmeticSettings = {
  ...DEFAULT_ARITHMETIC,
  operations: ["add"],
  addLeft: { min: 1, max: 1 },
  addRight: { min: 1, max: 1 },
};

let clock: ManualClock;

beforeEach(() => {
  vi.useFakeTimers();
  clock = manualClock();
});

afterEach(() => {
  vi.useRealTimers();
});

function onePlusOne(): KeyValueStore {
  return memoryStore({
    [SETTINGS_KEY]: JSON.stringify({ arithmetic: ONE_PLUS_ONE, durationS: 120 }),
  });
}

function setup(store: KeyValueStore = onePlusOne()) {
  render(<App clock={clock} store={store} newSeed={() => 5} />);
  leaveHome(store);
  fireEvent.click(screen.getByRole("button", { name: "Começar" }));
}

function advance(ms: number) {
  act(() => {
    clock.advance(ms);
    vi.advanceTimersByTime(ms);
  });
}

const box = () => screen.getByRole("textbox", { name: "Resposta" });
const answer = (text: string) => {
  fireEvent.change(box(), { target: { value: text } });
};

describe("clean calculation round", () => {
  it("game screen shows the skipped answer for FLASH_MS then hides it", () => {
    setup();
    fireEvent.keyDown(box(), { key: "Enter", ctrlKey: true });
    expect(screen.getByTestId("skipped").textContent).toBe("Pulada: 1 + 1 = 2");
    expect(screen.getByTestId("skipped").getAttribute("role")).toBe("status");
    advance(FLASH_MS - 1);
    expect(screen.getByTestId("skipped")).toBeTruthy();
    advance(1);
    expect(screen.queryByTestId("skipped")).toBeNull();
    expect(screen.queryByTestId("shell-status")).toBeNull();
    expect(screen.getByTestId("round-exit-hint").textContent).toBe("Esc para sair");
  });

  it("game screen never shows the verdict queue during the round", () => {
    setup();
    answer("2");
    answer("3");
    answer("");
    answer("2");
    expect(screen.queryByRole("list", { name: "Submissões" })).toBeNull();
    expect(document.activeElement).toBe(box());
  });

  it("game round bar shows only time and hits and exit hint", () => {
    setup();
    const labels = [...screen.getByTestId("round-bar").querySelectorAll(".round-label")].map(
      (l) => l.textContent,
    );
    expect(labels).toEqual(["tempo", "acertos"]);
    expect(screen.queryByTestId("shell-status")).toBeNull();
    const hint = screen.getByTestId("round-exit-hint").textContent?.replace(/\s+/g, " ").trim();
    expect(hint).toBe("Esc para sair");
  });
});
