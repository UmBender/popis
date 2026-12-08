// @vitest-environment jsdom
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { manualClock, type ManualClock } from "../core/clock";
import { GDB_OUT_KIND_LABELS } from "../gdb/out-drill";
import {
  GDB_OUT_DRILL_LEVELS,
  GDB_OUT_LEVEL_NAMES,
  generateOutputItemForLevel,
} from "../gdb/out-levels";
import { DAY_MS } from "../stats/summary";
import { DEFAULT_ADAPTIVE_SETTINGS, loadAdaptiveSettings } from "../storage/adaptive";
import { loadEvents, recordEvents } from "../storage/events";
import {
  GDB_OUT_KEY,
  appendGdbOutResult,
  loadGdbOutResults,
  loadGdbOutSettings,
  saveGdbOutSettings,
} from "../storage/gdb";
import { memoryStore, type KeyValueStore } from "../storage/history";
import { App } from "./App";
import { GdbScreen } from "./GdbScreen";

// T26 AC-7 & T98 AC-1..AC-9: GDB Saída screen — 6 cumulative levels + Todos via LevelPicker,
// auto-level, ephemeral focused practice, isolated version 2 metrics, and daily block support.

const SEED = 29;
let clock: ManualClock;

beforeEach(() => {
  vi.useFakeTimers();
  clock = manualClock();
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

function setup(store: KeyValueStore = memoryStore(), start = true) {
  const onLearn = vi.fn();
  const onRunning = vi.fn();
  const onProgress = vi.fn();
  const result = render(
    <GdbScreen
      drill="output"
      clock={clock}
      store={store}
      newSeed={() => SEED}
      onBack={vi.fn()}
      onRunning={onRunning}
      onLearn={onLearn}
      onProgress={onProgress}
    />,
  );
  if (start) startRound();
  return { store, onLearn, onRunning, onProgress, unmount: result.unmount };
}

function startRound() {
  fireEvent.click(screen.getByRole("button", { name: "Começar" }));
}

const input = () => screen.getByRole<HTMLInputElement>("textbox", { name: "Saída do gdb" });

function submit(val: string) {
  const box = input();
  fireEvent.change(box, { target: { value: val } });
  fireEvent.keyDown(box, { key: "Enter" });
}

describe("GdbScreen Output mode (T26 AC-7, T98)", () => {
  it("typing the gdb value counts as correct", () => {
    const store = memoryStore({
      [GDB_OUT_KEY]: JSON.stringify({ version: 2, durationS: 60, level: 1 }),
    });
    setup(store);

    const item0 = generateOutputItemForLevel(SEED, 0, 1);
    expect(screen.getByTestId("gdb-out-command").textContent).toContain(item0.command);
    expect(screen.getByTestId("gdb-out-code").textContent).toContain("int main()");

    // Optional $1 = prefix is accepted.
    submit(`$1 = ${item0.canonical}`);

    expect(screen.getByTestId("gdb-out-score").textContent).toBe("1");
    expect(screen.getByTestId("gdb-out-feedback").getAttribute("data-outcome")).toBe("correct");

    const item1 = generateOutputItemForLevel(SEED, 1, 1);
    expect(screen.getByTestId("gdb-out-command").textContent).toContain(item1.command);
  });

  it("a wrong value shows the real output and the reason", () => {
    const store = memoryStore({
      [GDB_OUT_KEY]: JSON.stringify({ version: 2, durationS: 60, level: 5 }),
    });
    setup(store);

    const item0 = generateOutputItemForLevel(SEED, 0, 5);
    const item1 = generateOutputItemForLevel(SEED, 1, 5);

    submit("0xdeadbeef");

    const feedback = screen.getByTestId("gdb-out-feedback");
    expect(feedback.getAttribute("data-outcome")).toBe("wrong");
    expect(feedback.textContent).toContain(item0.canonical);
    expect(feedback.textContent).toContain(item0.reason);
    expect(screen.getByTestId("gdb-out-score").textContent).toBe("0");
    expect(screen.getByTestId("gdb-out-command").textContent).toContain(item1.command);
  });

  it("the round ends at 60 s on the fake clock and saves version 2 result + leveled events", () => {
    const store = memoryStore({
      [GDB_OUT_KEY]: JSON.stringify({ version: 2, durationS: 60, level: 2 }),
    });
    setup(store);

    const item0 = generateOutputItemForLevel(SEED, 0, 2);
    submit(item0.canonical);
    submit("errado");

    expect(screen.getByTestId("gdb-out-time").textContent).toBe("60 s");
    advance(60_500);

    expect(screen.getByTestId("result")).toBeTruthy();
    expect(screen.getByTestId("gdb-out-kind-table")).toBeTruthy();
    expect(screen.getByTestId("gdb-out-wrong-list").textContent).toContain("errado");
    const saved = loadGdbOutResults(store);
    expect(saved).toHaveLength(1);
    expect(saved[0]?.version).toBe(2);
    expect(saved[0]?.level).toBe(2);

    const events = loadEvents(store);
    expect(events).toHaveLength(2);
    expect(events.every((e) => e.drill === "gdb.out" && e.config === "L2")).toBe(true);
    expect(events[0]?.kc).toBe(item0.kc);
    expect(events[0]?.ok).toBe(true);
    expect(events[1]?.ok).toBe(false);
  });

  it("renders page 1 config with GroupTabs, LevelPicker 1..6 + Todos without collapsed kinds, collapsed Formatos, and opens page 2", () => {
    const { onRunning } = setup(memoryStore(), false);
    expect(document.querySelector("form.screen.config.gdb")).not.toBeNull();
    expect(screen.getByRole("heading", { level: 1, name: "GDB" })).toBeTruthy();
    expect(
      within(screen.getByRole("navigation", { name: "GDB" }))
        .getByRole("button", { name: "Saída" })
        .getAttribute("aria-pressed"),
    ).toBe("true");
    expect(document.querySelectorAll("select")).toHaveLength(0);
    for (const cb of document.querySelectorAll<HTMLInputElement>('input[type="checkbox"]')) {
      expect(cb.closest(".choice-card, .switch")).not.toBeNull();
    }

    const panels = Array.from(document.querySelectorAll<HTMLElement>("[data-panel]")).map(
      (el) => el.dataset["panel"],
    );
    expect(panels).toEqual(["title", "options", "reference", "history"]);
    expect(screen.queryByTestId("gdb-out-code")).toBeNull();
    expect(screen.queryByTestId("gdb-out-kinds-details")).toBeNull();

    const levelGroup = screen.getByRole("radiogroup", { name: "Nível" });
    expect(within(levelGroup).getAllByRole("radio")).toHaveLength(7);
    for (const lv of GDB_OUT_DRILL_LEVELS) {
      expect(
        within(levelGroup).getByRole("radio", {
          name: `${String(lv)} · ${GDB_OUT_LEVEL_NAMES[lv]}`,
        }),
      ).toBeTruthy();
    }
    expect(within(levelGroup).getByRole("radio", { name: "Todos" })).toBeTruthy();

    fireEvent.keyDown(document.body, { key: "Enter" });
    expect(onRunning).toHaveBeenLastCalledWith(true);
    expect(screen.queryByRole("navigation", { name: "GDB" })).toBeNull();
    expect(screen.queryByRole("region", { name: "Configuração" })).toBeNull();
    expect(document.activeElement).toBe(input());
    expect(document.body.textContent).toContain("O tempo começa na primeira tecla");
  });

  it("shows level names and reveals added output types on hover and keyboard focus", () => {
    setup(memoryStore(), false);
    const levelGroup = screen.getByRole("radiogroup", { name: "Nível" });
    const lv4Radio = within(levelGroup).getByRole("radio", {
      name: `4 · ${GDB_OUT_LEVEL_NAMES[4]}`,
    });

    expect(screen.queryByTestId("gdb-out-level-tip")).toBeNull();
    fireEvent.mouseEnter(lv4Radio.closest("label")!);
    expect(screen.getByTestId("gdb-out-level-tip").textContent).toContain("struct");
    expect(screen.getByTestId("gdb-out-level-tip").textContent).toContain("O nível 4 acrescenta");
    fireEvent.mouseLeave(lv4Radio.closest("label")!);
    expect(screen.queryByTestId("gdb-out-level-tip")).toBeNull();

    fireEvent.focus(lv4Radio);
    expect(screen.getByTestId("gdb-out-level-tip").textContent).toContain("ponteiro");
    fireEvent.blur(lv4Radio);
    expect(screen.queryByTestId("gdb-out-level-tip")).toBeNull();
  });

  it("allows selecting any level 1..6 or Todos freely and persists in popis.gdb-output", () => {
    const store = memoryStore();
    render(<App clock={clock} store={store} newSeed={() => SEED} />);

    fireEvent.click(screen.getByRole("radio", { name: "Saída" }));
    expect(screen.getByRole("heading", { level: 1, name: "GDB" })).toBeTruthy();

    const levelGroup = screen.getByRole("radiogroup", { name: "Nível" });
    fireEvent.click(
      within(levelGroup).getByRole("radio", { name: `6 · ${GDB_OUT_LEVEL_NAMES[6]}` }),
    );
    expect(loadGdbOutSettings(store).level).toBe(6);

    fireEvent.click(within(levelGroup).getByRole("radio", { name: "Todos" }));
    expect(loadGdbOutSettings(store).level).toBe("all");

    fireEvent.click(
      within(levelGroup).getByRole("radio", { name: `3 · ${GDB_OUT_LEVEL_NAMES[3]}` }),
    );
    expect(loadGdbOutSettings(store).level).toBe(3);

    // Start round via Começar, skip with Ctrl+Enter, exit with Esc.
    startRound();
    const box = input();
    fireEvent.change(box, { target: { value: "0" } });
    expect(screen.queryByRole("radiogroup", { name: "Treinos" })).toBeNull();

    fireEvent.keyDown(box, { key: "Enter", ctrlKey: true });
    expect(screen.getByTestId("gdb-out-feedback").getAttribute("data-outcome")).toBe("skipped");

    fireEvent.keyDown(box, { key: "Escape" });
    expect(screen.getByRole("radiogroup", { name: "Treinos" })).toBeTruthy();
    expect(screen.getByRole("region", { name: "Configuração" })).toBeTruthy();
  });

  it("focused output practice draws only lesson kinds, shows Praticando banner and Voltar aos níveis, and skips saving results/events", () => {
    const store = memoryStore({
      [GDB_OUT_KEY]: JSON.stringify({ version: 2, durationS: 30, level: 4 }),
    });
    const onExit = vi.fn();
    render(
      <GdbScreen
        drill="output"
        clock={clock}
        store={store}
        newSeed={() => SEED}
        onBack={vi.fn()}
        outputPractice={{ title: "sizeof, alinhamento e padding", kinds: ["sizeof"] }}
        onExitOutputPractice={onExit}
      />,
    );

    expect(screen.getByTestId("gdb-out-practice-focus").textContent).toContain(
      "Praticando: sizeof, alinhamento e padding",
    );
    expect(screen.queryByRole("checkbox", { name: "Nível automático" })).toBeNull();
    expect(screen.queryByRole("radiogroup", { name: "Nível" })).toBeNull();

    startRound();
    expect(screen.getByTestId("gdb-out-command").textContent).toContain("sizeof");
    submit("4");
    advance(31_000);

    expect(screen.getByTestId("result")).toBeTruthy();
    expect(loadGdbOutResults(store)).toEqual([]);
    expect(loadEvents(store)).toEqual([]);
    expect(loadGdbOutSettings(store)).toEqual({ version: 2, durationS: 30, level: 4 });

    fireEvent.click(screen.getByRole("button", { name: "Configurar" }));
    fireEvent.click(screen.getByRole("button", { name: "Voltar aos níveis" }));
    expect(onExit).toHaveBeenCalledTimes(1);
  });

  it("toggles auto-level and goal, updates level after round, and opens gdb-output daily block at recommended level", () => {
    const now = clock.wallTime();
    const store = memoryStore({
      [GDB_OUT_KEY]: JSON.stringify({ version: 2, durationS: 30, level: 4 }),
    });
    const { unmount } = setup(store, false);

    const autoCheck = screen.getByRole<HTMLInputElement>("checkbox", { name: "Nível automático" });
    expect(autoCheck.checked).toBe(false);
    expect(loadAdaptiveSettings(store).autoLevel["gdb-output"]).toBe(false);
    expect(screen.queryByRole("radiogroup", { name: "Meta de acerto" })).toBeNull();

    fireEvent.click(autoCheck);
    expect(autoCheck.checked).toBe(true);
    expect(loadAdaptiveSettings(store).autoLevel["gdb-output"]).toBe(true);
    expect(screen.getByRole("radiogroup", { name: "Nível" }).className).toContain("off");
    const targetGroup = screen.getByRole("radiogroup", { name: "Meta de acerto" });
    fireEvent.click(within(targetGroup).getByRole("radio", { name: "90%" }));
    expect(loadAdaptiveSettings(store).targetAccuracy).toBe(0.9);

    startRound();
    for (let i = 0; i < 6; i++) {
      fireEvent.keyDown(input(), { key: "Enter", ctrlKey: true });
    }
    advance(31_000);
    expect(loadGdbOutSettings(store).level).toBe(3);
    unmount();

    // Daily block integration for gdb.out stalled/weak KC.
    const dailyStore = memoryStore({
      [GDB_OUT_KEY]: JSON.stringify({ version: 2, durationS: 60, level: "all" }),
    });
    const events = Array.from({ length: 22 }, (_, i) => ({
      at: now - (22 - i) * DAY_MS,
      drill: "gdb.out" as const,
      config: "L1",
      kc: "gdb.out.ponteiro",
      ok: i % 3 === 0,
      timeMs: 3200,
      extra: { seed: 1, i, kind: "ponteiro", skipped: i % 3 !== 0 },
    }));
    recordEvents(dailyStore, events, now);

    render(<App clock={clock} store={dailyStore} newSeed={() => SEED} />);
    fireEvent.click(screen.getByRole("radio", { name: "Treino do dia" }));
    const dailyList = screen.getByTestId("daily-blocks");
    const blocks = within(dailyList).getAllByRole("listitem");
    const gdbOutBlock = blocks.find((li) =>
      (li.textContent ?? "").includes(GDB_OUT_KIND_LABELS.ponteiro),
    );
    expect(gdbOutBlock).toBeDefined();
    fireEvent.click(within(gdbOutBlock!).getByRole("button", { name: "Abrir treino" }));
    expect(screen.getByRole("heading", { level: 1, name: "GDB" })).toBeTruthy();
    expect(
      within(screen.getByRole("navigation", { name: "GDB" }))
        .getByRole("button", { name: "Saída" })
        .getAttribute("aria-pressed"),
    ).toBe("true");
    const chosenLevel = loadGdbOutSettings(dailyStore).level;
    expect(typeof chosenLevel).toBe("number");
    expect(chosenLevel).toBeGreaterThanOrEqual(1);
    expect(chosenLevel).toBeLessThanOrEqual(6);
  });

  it("disables auto-level in Todos and keeps Todos after finishing a round", () => {
    const store = memoryStore({
      [GDB_OUT_KEY]: JSON.stringify({ version: 2, durationS: 30, level: "all" }),
    });
    store.setItem(
      "popis.adaptive.v1",
      JSON.stringify({
        ...DEFAULT_ADAPTIVE_SETTINGS,
        autoLevel: { ...DEFAULT_ADAPTIVE_SETTINGS.autoLevel, "gdb-output": true },
      }),
    );
    setup(store, false);

    const autoCheck = screen.getByRole<HTMLInputElement>("checkbox", { name: "Nível automático" });
    expect(autoCheck.disabled).toBe(true);
    expect(autoCheck.checked).toBe(false);

    startRound();
    submit("zzz");
    advance(31_000);
    expect(loadGdbOutSettings(store).level).toBe("all");
    expect(loadGdbOutResults(store)[0]?.level).toBe("all");
    expect(loadEvents(store)[0]?.config).toBe("all");
  });

  it("isolates performance block best, mean and trend by level and duration, including Todos", () => {
    const now = clock.wallTime();
    const store = memoryStore();
    saveGdbOutSettings(store, { version: 2, durationS: 60, level: 1 });
    appendGdbOutResult(store, {
      version: 2,
      durationS: 60,
      level: 1,
      seed: 1,
      correct: 10,
      wrong: 0,
      skipped: 0,
      finishedAt: now - 3 * DAY_MS,
    });
    appendGdbOutResult(store, {
      version: 2,
      durationS: 60,
      level: 2,
      seed: 2,
      correct: 25,
      wrong: 0,
      skipped: 0,
      finishedAt: now - 2 * DAY_MS,
    });
    appendGdbOutResult(store, {
      version: 2,
      durationS: 60,
      level: "all",
      seed: 3,
      correct: 18,
      wrong: 1,
      skipped: 0,
      finishedAt: now - DAY_MS,
    });

    const { onProgress } = setup(store, false);
    const summary = () => screen.getByTestId("gdb-out-summary");
    expect(summary().textContent).toContain("10");
    expect(summary().textContent).not.toContain("25");

    const levelGroup = screen.getByRole("radiogroup", { name: "Nível" });
    fireEvent.click(
      within(levelGroup).getByRole("radio", { name: `2 · ${GDB_OUT_LEVEL_NAMES[2]}` }),
    );
    expect(summary().textContent).toContain("25");

    fireEvent.click(within(levelGroup).getByRole("radio", { name: "Todos" }));
    expect(summary().textContent).toContain("18");

    fireEvent.click(within(summary()).getByRole("button", { name: "Ver Evolução →" }));
    expect(onProgress).toHaveBeenCalledWith("gdb-output");

    fireEvent.click(
      within(screen.getByRole("radiogroup", { name: "Duração" })).getByRole("radio", {
        name: "30 s",
      }),
    );
    expect(summary().textContent).not.toContain("18");
  });

  it("command button in the Formatos reference panel jumps to the output lesson", () => {
    const { onLearn } = setup(memoryStore(), false);
    const ref = screen.getByRole<HTMLDetailsElement>("group", { name: "Formatos" });
    expect(ref.open).toBe(false);
    fireEvent.click(ref.querySelector("summary")!);
    expect(within(ref).queryByRole("button", { name: "aprender" })).toBeNull();
    const links = ref.querySelectorAll<HTMLButtonElement>("button.cmd");
    expect(links.length).toBeGreaterThanOrEqual(5);
    fireEvent.click(links[0]!);
    expect(onLearn).toHaveBeenCalledTimes(1);
    expect(typeof onLearn.mock.calls[0]?.[0]).toBe("string");
  });

  it("handles duration change, form submit, restart shortcut, warning tone and results keyboard", () => {
    const store = memoryStore({
      [GDB_OUT_KEY]: JSON.stringify({ version: 2, durationS: 60, level: 1 }),
    });
    setup(store, false);

    fireEvent.click(
      within(screen.getByRole("radiogroup", { name: "Duração" })).getByRole("radio", {
        name: "30 s",
      }),
    );
    expect(loadGdbOutSettings(store).durationS).toBe(30);
    startRound();

    // Empty Enter and non-Enter keys do nothing.
    fireEvent.keyDown(input(), { key: "a" });
    fireEvent.keyDown(input(), { key: "Enter" });
    expect(screen.queryByTestId("gdb-out-feedback")).toBeNull();

    const item0 = generateOutputItemForLevel(SEED, 0, 1);
    fireEvent.change(input(), { target: { value: item0.canonical } });
    fireEvent.click(screen.getByRole("button", { name: "Enviar" }));
    expect(screen.getByTestId("gdb-out-score").textContent).toBe("1");

    advance(25_000);
    expect(screen.getByTestId("gdb-out-time").className).toContain("warning");
    advance(6_000);
    expect(screen.getByTestId("gdb-out-final-score").textContent).toBe("1 acerto em 30 s");

    fireEvent.click(screen.getByRole("button", { name: "Jogar de novo" }));
    expect(screen.queryByTestId("result")).toBeNull();

    fireEvent.change(input(), { target: { value: "0" } });
    fireEvent.keyDown(input(), { key: "Enter", ctrlKey: true, shiftKey: true });
    expect(input().value).toBe("");

    fireEvent.change(input(), { target: { value: "0" } });
    advance(31_000);
    expect(screen.getByTestId("result")).toBeTruthy();
    fireEvent.keyDown(window, { key: "Enter" });
    expect(screen.queryByTestId("result")).toBeNull();

    fireEvent.change(input(), { target: { value: "0" } });
    advance(31_000);
    expect(screen.getByTestId("result")).toBeTruthy();
    fireEvent.keyDown(window, { key: "a" });
    expect(screen.getByTestId("result")).toBeTruthy();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.getByRole("region", { name: "Configuração" })).toBeTruthy();

    startRound();
    fireEvent.change(input(), { target: { value: "0" } });
    advance(31_000);
    fireEvent.click(screen.getByRole("button", { name: "Configurar" }));
    expect(screen.getByRole("region", { name: "Configuração" })).toBeTruthy();
    expect(screen.getByTestId("gdb-out-summary").textContent).toContain("Melhor");
  });
});
