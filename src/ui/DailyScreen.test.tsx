// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { manualClock, type ManualClock } from "../core/clock";
import { loadAdaptiveSettings } from "../storage/adaptive";
import { DEFAULT_SETTINGS, memoryStore, saveSettings } from "../storage/history";
import { DailyScreen } from "./DailyScreen";

const NOW = Date.UTC(2026, 11, 1, 12, 0, 0);
const SEED = 7;

let clock: ManualClock;

beforeEach(() => {
  vi.useFakeTimers();
  clock = manualClock(NOW);
});

afterEach(() => {
  vi.useRealTimers();
});

function advance(ms: number) {
  act(() => {
    clock.advance(ms);
    vi.advanceTimersByTime(ms);
  });
}

describe("DailyScreen completed blocks (T88 AC-4)", () => {
  it("records title and durationMin of executed blocks in popis.adaptive.v1 and skips unrunnable blocks", () => {
    const store = memoryStore();
    render(<DailyScreen store={store} clock={clock} newSeed={() => SEED} onChooseItem={vi.fn()} />);

    // Starter plan has Aritmética (2 min), Estimativa (2 min), Vim: Movimento (skipped by paramsForBlock).
    fireEvent.click(screen.getByRole("button", { name: "Começar treino do dia" }));

    // Block 1: Aritmética
    expect(screen.getByTestId("daily-progress").textContent).toContain("Aritmética");
    fireEvent.keyDown(screen.getByRole("textbox", { name: "Resposta" }), { key: "Enter" });
    advance(121_000);

    // Block 2: Estimativa
    expect(screen.getByTestId("daily-progress").textContent).toContain("Estimativa");
    fireEvent.keyDown(screen.getByRole("textbox", { name: "Resposta" }), { key: "Enter" });
    advance(121_000);

    // Block 3 (Vim: Movimento) is skipped and the session completes.
    expect(screen.getByTestId("daily-done")).toBeTruthy();
    const sessions = loadAdaptiveSettings(store).dailySessions;
    expect(sessions).toHaveLength(1);
    expect(sessions[0]?.blocks).toEqual([
      { title: "Aritmética", durationMin: 2 },
      { title: "Estimativa", durationMin: 2 },
    ]);
  });

  it("opening a daily block with a level calls onChooseItem with the block drill and level even when Todos is active (T94 AC-9)", () => {
    const store = memoryStore();
    saveSettings(store, {
      ...DEFAULT_SETTINGS,
      all: { arithmetic: true, factoring: true, estimation: true, sums: true },
    });
    const onChooseItem = vi.fn();
    render(
      <DailyScreen store={store} clock={clock} newSeed={() => SEED} onChooseItem={onChooseItem} />,
    );

    const openButtons = screen.getAllByRole("button", { name: "Abrir treino" });
    fireEvent.click(openButtons[0]!);
    expect(onChooseItem).toHaveBeenCalledWith("arithmetic", 2);
  });
});
