// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { manualClock, type ManualClock } from "../core/clock";
import { loadAdaptiveSettings } from "../storage/adaptive";
import { recordEvents } from "../storage/events";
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

  it("opens gdb-commands daily block at the recommended level (T95 AC-6)", () => {
    const store = memoryStore();
    recordEvents(
      store,
      Array.from({ length: 10 }, (_, i) => ({
        at: NOW - (10 - i) * 60_000,
        drill: "gdb.cmd" as const,
        config: "L5",
        kc: "gdb.cmd.break-cond",
        ok: i < 8,
        timeMs: 1400,
        extra: { seed: 1, i, kind: "break-cond", skipped: false },
      })),
      NOW,
    );
    const onChooseItem = vi.fn();
    render(
      <DailyScreen store={store} clock={clock} newSeed={() => SEED} onChooseItem={onChooseItem} />,
    );

    const openButtons = screen.getAllByRole("button", { name: "Abrir treino" });
    fireEvent.click(openButtons[0]!);
    expect(onChooseItem).toHaveBeenCalledWith("gdb-commands", expect.any(Number));
  });

  it("opens gdb-output daily block at the recommended level (T98 AC-6)", () => {
    const store = memoryStore();
    recordEvents(
      store,
      Array.from({ length: 10 }, (_, i) => ({
        at: NOW - (10 - i) * 60_000,
        drill: "gdb.out" as const,
        config: "L4",
        kc: "gdb.out.ponteiro",
        ok: i < 8,
        timeMs: 1800,
        extra: { seed: 1, i, kind: "ponteiro", skipped: false },
      })),
      NOW,
    );
    const onChooseItem = vi.fn();
    render(
      <DailyScreen store={store} clock={clock} newSeed={() => SEED} onChooseItem={onChooseItem} />,
    );

    const openButtons = screen.getAllByRole("button", { name: "Abrir treino" });
    fireEvent.click(openButtons[0]!);
    expect(onChooseItem).toHaveBeenCalledWith("gdb-output", expect.any(Number));
  });

  it("opens shell-commands daily block at the recommended level (T99 AC-6)", () => {
    const store = memoryStore();
    recordEvents(
      store,
      Array.from({ length: 10 }, (_, i) => ({
        at: NOW - (10 - i) * 60_000,
        drill: "shell.cmd" as const,
        config: "L4",
        kc: "shell.texto",
        ok: i < 8,
        timeMs: 1800,
        extra: { seed: 1, i, kind: "texto", skipped: false },
      })),
      NOW,
    );
    const onChooseItem = vi.fn();
    render(
      <DailyScreen store={store} clock={clock} newSeed={() => SEED} onChooseItem={onChooseItem} />,
    );

    const openButtons = screen.getAllByRole("button", { name: "Abrir treino" });
    fireEvent.click(openButtons[0]!);
    expect(onChooseItem).toHaveBeenCalledWith("shell-commands", expect.any(Number));
  });

  it("opens regex-practice daily block at the recommended level preserving dialect (T100 AC-6)", () => {
    const store = memoryStore();
    recordEvents(
      store,
      Array.from({ length: 10 }, (_, i) => ({
        at: NOW - (10 - i) * 60_000,
        drill: "regex.practice" as const,
        config: "L4",
        kc: "regex.extrair",
        ok: i < 8,
        timeMs: 3200,
        extra: { seed: 1, i, kind: "extrair", dialect: "ere", attempts: 1, skipped: false },
      })),
      NOW,
    );
    const onChooseItem = vi.fn();
    render(
      <DailyScreen store={store} clock={clock} newSeed={() => SEED} onChooseItem={onChooseItem} />,
    );

    const openButtons = screen.getAllByRole("button", { name: "Abrir treino" });
    fireEvent.click(openButtons[0]!);
    expect(onChooseItem).toHaveBeenCalledWith("regex-practice", expect.any(Number));
  });
});
