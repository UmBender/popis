// @vitest-environment jsdom
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { manualClock, type ManualClock } from "../core/clock";
import { generateCommandItem } from "../gdb/cmd-drill";
import {
  GDB_CMD_LEVELS,
  GDB_CMD_LEVEL_NAMES,
  GDB_CMD_LEVEL_TIP_ITEMS,
  generateCommandItemForLevel,
} from "../gdb/cmd-levels";
import { GDB_CMD_KIND_LABELS } from "../gdb/cmd-drill";
import { DAY_MS } from "../stats/summary";
import { DEFAULT_ADAPTIVE_SETTINGS, loadAdaptiveSettings } from "../storage/adaptive";
import { loadEvents, recordEvents } from "../storage/events";
import {
  GDB_KEY,
  appendGdbResult,
  loadGdbResults,
  loadGdbSettings,
  saveGdbSettings,
} from "../storage/gdb";
import { memoryStore, type KeyValueStore } from "../storage/history";
import { App } from "./App";
import { GdbScreen } from "./GdbScreen";

// T25 AC-5 & T95 AC-1..AC-9: GDB Comandos screen with 7 levels + Todos, LevelPicker,
// auto-level, ephemeral focused practice, isolated version 2 metrics, and daily block support.

const SEED = 23;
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
  const rendered = render(
    <GdbScreen
      drill="commands"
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
  return { store, onLearn, onRunning, onProgress, unmount: rendered.unmount };
}

function startRound() {
  fireEvent.click(screen.getByRole("button", { name: "Começar" }));
}

const input = () => screen.getByRole<HTMLInputElement>("textbox", { name: "Comando gdb" });

function submit(cmd: string) {
  const box = input();
  fireEvent.change(box, { target: { value: cmd } });
  fireEvent.keyDown(box, { key: "Enter" });
}

describe("GdbScreen Commands mode (T25, T95)", () => {
  it("Enter submits and an accepted alias counts as correct", () => {
    const store = memoryStore({
      [GDB_KEY]: JSON.stringify({ durationS: 60, level: 1 }),
    });
    setup(store);

    const item0 = generateCommandItemForLevel(SEED, 0, 1);
    expect(screen.getByTestId("gdb-prompt").textContent).toBe(item0.prompt);
    expect(screen.getByTestId("gdb-code").textContent).toContain(item0.lines[0] ?? "");
    expect(screen.getByTestId("gdb-session")).toBeTruthy();

    const alias = item0.alternatives[0] ?? item0.canonical;
    submit(alias);

    expect(screen.getByTestId("gdb-score").textContent).toBe("1");
    expect(screen.getByTestId("gdb-feedback").getAttribute("data-outcome")).toBe("correct");

    const item1 = generateCommandItemForLevel(SEED, 1, 1);
    expect(screen.getByTestId("gdb-prompt").textContent).toBe(item1.prompt);
  });

  it("a wrong command shows the canonical form and moves on", () => {
    const store = memoryStore({
      [GDB_KEY]: JSON.stringify({ durationS: 60, level: 1 }),
    });
    setup(store);

    const item0 = generateCommandItemForLevel(SEED, 0, 1);
    const item1 = generateCommandItemForLevel(SEED, 1, 1);

    submit("zzz");

    const feedback = screen.getByTestId("gdb-feedback");
    expect(feedback.getAttribute("data-outcome")).toBe("wrong");
    expect(feedback.textContent).toContain(item0.canonical);
    expect(screen.getByTestId("gdb-score").textContent).toBe("0");
    expect(screen.getByTestId("gdb-prompt").textContent).toBe(item1.prompt);
  });

  it("the round ends at 60 s on the fake clock and saves version 2 result + leveled events", () => {
    const store = memoryStore({
      [GDB_KEY]: JSON.stringify({ durationS: 60, level: 2 }),
    });
    setup(store);

    const item0 = generateCommandItemForLevel(SEED, 0, 2);
    submit(item0.canonical);
    submit("zzz");

    expect(screen.getByTestId("gdb-time").textContent).toBe("60 s");
    advance(60_500);

    expect(screen.getByTestId("result")).toBeTruthy();
    expect(screen.getByTestId("gdb-kind-table")).toBeTruthy();
    expect(screen.getByTestId("gdb-wrong-list").textContent).toContain("zzz");
    const saved = loadGdbResults(store);
    expect(saved).toHaveLength(1);
    expect(saved[0]?.version).toBe(2);
    expect(saved[0]?.level).toBe(2);

    const events = loadEvents(store);
    expect(events).toHaveLength(2);
    expect(events.every((e) => e.drill === "gdb.cmd" && e.config === "L2")).toBe(true);
    expect(events[0]?.kc).toBe(item0.kc);
    expect(events[0]?.ok).toBe(true);
    expect(events[1]?.ok).toBe(false);
  });

  it("renders page 1 config with GroupTabs, shared LevelPicker 1..7 + Todos, auto-level switch, collapsed reference, and opens page 2", () => {
    const { onRunning } = setup(memoryStore(), false);
    expect(document.querySelector("form.screen.config.gdb")).not.toBeNull();
    expect(screen.getByRole("heading", { level: 1, name: "GDB" })).toBeTruthy();
    expect(
      within(screen.getByRole("navigation", { name: "GDB" }))
        .getByRole("button", { name: "Comandos" })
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
    expect(screen.queryByTestId("gdb-code")).toBeNull();
    expect(screen.queryByTestId("gdb-kinds-details")).toBeNull();

    const levelGroup = screen.getByRole("radiogroup", { name: "Nível" });
    const radios = within(levelGroup).getAllByRole<HTMLInputElement>("radio");
    expect(radios).toHaveLength(8);
    expect(radios[0]?.checked).toBe(true);
    expect(
      screen.getByRole<HTMLInputElement>("checkbox", { name: "Nível automático" }).checked,
    ).toBe(false);

    fireEvent.keyDown(document.body, { key: "Enter" });
    expect(onRunning).toHaveBeenLastCalledWith(true);
    expect(screen.queryByRole("navigation", { name: "GDB" })).toBeNull();
    expect(screen.queryByRole("region", { name: "Configuração" })).toBeNull();
    expect(document.activeElement).toBe(input());
    expect(document.body.textContent).toContain("O tempo começa na primeira tecla");
  });

  it("shows level number, name and added commands tooltip on hover and focus", () => {
    setup(memoryStore(), false);
    const levelGroup = screen.getByRole("radiogroup", { name: "Nível" });

    const level2 = within(levelGroup).getByRole("radio", {
      name: `2 · ${GDB_CMD_LEVEL_NAMES[2]}`,
    });
    fireEvent.mouseEnter(level2.closest("label") ?? level2);
    const tipHover = screen.getByTestId("gdb-level-tip");
    expect(tipHover.getAttribute("role")).toBe("tooltip");
    expect(tipHover.textContent).toContain("O nível 2 acrescenta");
    expect(tipHover.textContent).toContain(GDB_CMD_LEVEL_TIP_ITEMS[2][0]?.text ?? "");
    fireEvent.mouseLeave(level2.closest("label") ?? level2);
    expect(screen.queryByTestId("gdb-level-tip")).toBeNull();

    const level5 = within(levelGroup).getByRole("radio", {
      name: `5 · ${GDB_CMD_LEVEL_NAMES[5]}`,
    });
    fireEvent.focus(level5);
    const tipFocus = screen.getByTestId("gdb-level-tip");
    expect(tipFocus.textContent).toContain("O nível 5 acrescenta");
    expect(tipFocus.textContent).toContain(GDB_CMD_LEVEL_TIP_ITEMS[5][0]?.text ?? "");
    fireEvent.blur(level5);
    expect(screen.queryByTestId("gdb-level-tip")).toBeNull();
  });

  it("allows selecting every level 1..7 and Todos freely without completed lessons and persists choice", () => {
    const store = memoryStore();
    render(<App clock={clock} store={store} newSeed={() => SEED} />);

    fireEvent.click(screen.getByRole("radio", { name: "Comandos" }));
    expect(screen.getByRole("heading", { level: 1, name: "GDB" })).toBeTruthy();
    const levelGroup = screen.getByRole("radiogroup", { name: "Nível" });

    for (const lv of GDB_CMD_LEVELS) {
      const radio = within(levelGroup).getByRole<HTMLInputElement>("radio", {
        name: `${String(lv)} · ${GDB_CMD_LEVEL_NAMES[lv]}`,
      });
      expect(radio.disabled).toBe(false);
      fireEvent.click(radio);
      expect(loadGdbSettings(store).level).toBe(lv);
    }

    fireEvent.click(within(levelGroup).getByRole("radio", { name: "Todos" }));
    expect(loadGdbSettings(store).level).toBe("all");
  });

  it("supports level selection, skip, restart, Esc exit and opens from the app tree", () => {
    const store = memoryStore();
    render(<App clock={clock} store={store} newSeed={() => SEED} />);

    fireEvent.click(screen.getByRole("radio", { name: "Comandos" }));
    const levelGroup = screen.getByRole("radiogroup", { name: "Nível" });
    fireEvent.click(
      within(levelGroup).getByRole("radio", { name: `2 · ${GDB_CMD_LEVEL_NAMES[2]}` }),
    );
    expect(loadGdbSettings(store).level).toBe(2);

    startRound();
    const box = input();
    fireEvent.change(box, { target: { value: "b" } });
    expect(screen.queryByRole("radiogroup", { name: "Treinos" })).toBeNull();

    fireEvent.keyDown(box, { key: "Enter", ctrlKey: true });
    expect(screen.getByTestId("gdb-feedback").getAttribute("data-outcome")).toBe("skipped");

    fireEvent.keyDown(box, { key: "Escape" });
    expect(screen.getByRole("radiogroup", { name: "Treinos" })).toBeTruthy();
    expect(screen.getByRole("region", { name: "Configuração" })).toBeTruthy();
  });

  it("focused practice draws only lesson kinds, shows Praticando banner and Voltar aos níveis, and skips saving results/events", () => {
    const store = memoryStore({
      [GDB_KEY]: JSON.stringify({ durationS: 30, level: 4 }),
    });
    const onExit = vi.fn();
    render(
      <GdbScreen
        drill="commands"
        clock={clock}
        store={store}
        newSeed={() => SEED}
        onBack={vi.fn()}
        commandPractice={{ title: "Vigiar escritas com watch", kinds: ["vigia"] }}
        onExitCommandPractice={onExit}
      />,
    );

    expect(screen.getByTestId("gdb-practice-focus").textContent).toContain(
      "Praticando: Vigiar escritas com watch",
    );
    expect(screen.queryByRole("checkbox", { name: "Nível automático" })).toBeNull();
    expect(screen.queryByRole("radiogroup", { name: "Nível" })).toBeNull();

    startRound();
    const expected = generateCommandItem(SEED, 0, ["vigia"]);
    expect(screen.getByTestId("gdb-prompt").textContent).toBe(expected.prompt);
    submit(expected.canonical);
    advance(31_000);

    expect(screen.getByTestId("result")).toBeTruthy();
    expect(loadGdbResults(store)).toEqual([]);
    expect(loadEvents(store)).toEqual([]);
    expect(loadGdbSettings(store)).toEqual({ durationS: 30, level: 4 });

    fireEvent.click(screen.getByRole("button", { name: "Configurar" }));
    fireEvent.click(screen.getByRole("button", { name: "Voltar aos níveis" }));
    expect(onExit).toHaveBeenCalledTimes(1);
  });

  it("toggles auto-level and goal, updates level after round, and opens gdb-commands daily block at recommended level", () => {
    const now = clock.wallTime();
    const store = memoryStore({
      [GDB_KEY]: JSON.stringify({ durationS: 30, level: 4 }),
    });
    const { unmount } = setup(store, false);

    const autoCheck = screen.getByRole<HTMLInputElement>("checkbox", { name: "Nível automático" });
    expect(autoCheck.checked).toBe(false);
    expect(loadAdaptiveSettings(store).autoLevel["gdb-commands"]).toBe(false);
    expect(screen.queryByRole("radiogroup", { name: "Meta de acerto" })).toBeNull();

    fireEvent.click(autoCheck);
    expect(autoCheck.checked).toBe(true);
    expect(loadAdaptiveSettings(store).autoLevel["gdb-commands"]).toBe(true);
    expect(screen.getByRole("radiogroup", { name: "Nível" }).className).toContain("off");
    const targetGroup = screen.getByRole("radiogroup", { name: "Meta de acerto" });
    fireEvent.click(within(targetGroup).getByRole("radio", { name: "90%" }));
    expect(loadAdaptiveSettings(store).targetAccuracy).toBe(0.9);

    startRound();
    for (let i = 0; i < 6; i++) {
      fireEvent.keyDown(input(), { key: "Enter", ctrlKey: true });
    }
    advance(31_000);
    expect(loadGdbSettings(store).level).toBe(3);
    unmount();

    // Daily block integration for gdb.cmd stalled/weak KC.
    const dailyStore = memoryStore({
      [GDB_KEY]: JSON.stringify({ durationS: 60, level: "all" }),
    });
    const events = Array.from({ length: 22 }, (_, i) => ({
      at: now - (22 - i) * DAY_MS,
      drill: "gdb.cmd" as const,
      config: "L1",
      kc: "gdb.cmd.break-cond",
      ok: i % 3 === 0,
      timeMs: 3200,
      extra: { seed: 1, i, kind: "break-cond", skipped: i % 3 !== 0 },
    }));
    recordEvents(dailyStore, events, now);

    render(<App clock={clock} store={dailyStore} newSeed={() => SEED} />);
    fireEvent.click(screen.getByRole("radio", { name: "Treino do dia" }));
    const dailyList = screen.getByTestId("daily-blocks");
    const blocks = within(dailyList).getAllByRole("listitem");
    const gdbBlock = blocks.find((li) =>
      (li.textContent ?? "").includes(GDB_CMD_KIND_LABELS["break-cond"]),
    );
    expect(gdbBlock).toBeDefined();
    fireEvent.click(within(gdbBlock!).getByRole("button", { name: "Abrir treino" }));
    expect(screen.getByRole("heading", { level: 1, name: "GDB" })).toBeTruthy();
    expect(
      within(screen.getByRole("navigation", { name: "GDB" }))
        .getByRole("button", { name: "Comandos" })
        .getAttribute("aria-pressed"),
    ).toBe("true");
    const chosenLevel = loadGdbSettings(dailyStore).level;
    expect(typeof chosenLevel).toBe("number");
    expect(chosenLevel).toBeGreaterThanOrEqual(1);
    expect(chosenLevel).toBeLessThanOrEqual(7);
  });

  it("disables auto-level in Todos and keeps Todos after finishing a round", () => {
    const store = memoryStore({
      [GDB_KEY]: JSON.stringify({ durationS: 30, level: "all" }),
    });
    // Save adaptive autoLevel=true for gdb-commands to verify Todos ignores/disables it.
    store.setItem(
      "popis.adaptive.v1",
      JSON.stringify({
        ...DEFAULT_ADAPTIVE_SETTINGS,
        autoLevel: { ...DEFAULT_ADAPTIVE_SETTINGS.autoLevel, "gdb-commands": true },
      }),
    );
    setup(store, false);

    const autoCheck = screen.getByRole<HTMLInputElement>("checkbox", { name: "Nível automático" });
    expect(autoCheck.disabled).toBe(true);
    expect(autoCheck.checked).toBe(false);

    startRound();
    submit("zzz");
    advance(31_000);
    expect(loadGdbSettings(store).level).toBe("all");
    expect(loadGdbResults(store)[0]?.level).toBe("all");
    expect(loadEvents(store)[0]?.config).toBe("all");
  });

  it("isolates performance block best, mean and trend by level and duration, including Todos", () => {
    const now = clock.wallTime();
    const store = memoryStore();
    saveGdbSettings(store, { durationS: 60, level: 1 });
    appendGdbResult(store, {
      version: 2,
      durationS: 60,
      level: 1,
      seed: 1,
      correct: 10,
      wrong: 0,
      skipped: 0,
      finishedAt: now - 3 * DAY_MS,
    });
    appendGdbResult(store, {
      version: 2,
      durationS: 60,
      level: 2,
      seed: 2,
      correct: 25,
      wrong: 0,
      skipped: 0,
      finishedAt: now - 2 * DAY_MS,
    });
    appendGdbResult(store, {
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
    const summary = () => screen.getByTestId("gdb-summary");
    expect(summary().textContent).toContain("10");
    expect(summary().textContent).not.toContain("25");

    const levelGroup = screen.getByRole("radiogroup", { name: "Nível" });
    fireEvent.click(
      within(levelGroup).getByRole("radio", { name: `2 · ${GDB_CMD_LEVEL_NAMES[2]}` }),
    );
    expect(summary().textContent).toContain("25");

    fireEvent.click(within(levelGroup).getByRole("radio", { name: "Todos" }));
    expect(summary().textContent).toContain("18");

    fireEvent.click(within(summary()).getByRole("button", { name: "Ver Evolução →" }));
    expect(onProgress).toHaveBeenCalledWith("gdb-commands");

    fireEvent.click(
      within(screen.getByRole("radiogroup", { name: "Duração" })).getByRole("radio", {
        name: "30 s",
      }),
    );
    expect(summary().textContent).not.toContain("18");
  });

  it("command button in the Comandos reference panel jumps to the command lesson", () => {
    const { onLearn } = setup(memoryStore(), false);
    const ref = screen.getByRole<HTMLDetailsElement>("group", { name: "Comandos" });
    expect(ref.open).toBe(false);
    fireEvent.click(ref.querySelector("summary")!);
    expect(within(ref).queryByRole("button", { name: "aprender" })).toBeNull();
    const links = ref.querySelectorAll<HTMLButtonElement>("button.cmd");
    expect(links.length).toBeGreaterThanOrEqual(30);
    fireEvent.click(links[0]!);
    expect(onLearn).toHaveBeenCalledTimes(1);
    expect(typeof onLearn.mock.calls[0]?.[0]).toBe("string");
  });

  it("handles duration change, form submit button, restart shortcut, warning tone and results keyboard", () => {
    const store = memoryStore({
      [GDB_KEY]: JSON.stringify({ durationS: 60, level: 1 }),
    });
    setup(store, false);

    fireEvent.click(
      within(screen.getByRole("radiogroup", { name: "Duração" })).getByRole("radio", {
        name: "30 s",
      }),
    );
    expect(loadGdbSettings(store).durationS).toBe(30);
    startRound();

    fireEvent.keyDown(input(), { key: "a" });
    fireEvent.keyDown(input(), { key: "Enter" });
    expect(screen.queryByTestId("gdb-feedback")).toBeNull();

    const item0 = generateCommandItemForLevel(SEED, 0, 1);
    fireEvent.change(input(), { target: { value: item0.canonical } });
    fireEvent.click(screen.getByRole("button", { name: "Enviar" }));
    expect(screen.getByTestId("gdb-score").textContent).toBe("1");

    advance(25_000);
    expect(screen.getByTestId("gdb-time").className).toContain("warning");
    advance(6_000);
    expect(screen.getByTestId("gdb-final-score").textContent).toBe("1 acerto em 30 s");

    fireEvent.click(screen.getByRole("button", { name: "Jogar de novo" }));
    expect(screen.queryByTestId("result")).toBeNull();

    fireEvent.change(input(), { target: { value: "zzz" } });
    fireEvent.keyDown(input(), { key: "Enter", ctrlKey: true, shiftKey: true });
    expect(input().value).toBe("");

    fireEvent.change(input(), { target: { value: "zzz" } });
    advance(31_000);
    expect(screen.getByTestId("result")).toBeTruthy();
    fireEvent.keyDown(window, { key: "Enter" });
    expect(screen.queryByTestId("result")).toBeNull();

    fireEvent.change(input(), { target: { value: "zzz" } });
    advance(31_000);
    expect(screen.getByTestId("result")).toBeTruthy();
    fireEvent.keyDown(window, { key: "a" });
    expect(screen.getByTestId("result")).toBeTruthy();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.getByRole("region", { name: "Configuração" })).toBeTruthy();

    startRound();
    fireEvent.change(input(), { target: { value: "zzz" } });
    advance(31_000);
    fireEvent.click(screen.getByRole("button", { name: "Configurar" }));
    expect(screen.getByRole("region", { name: "Configuração" })).toBeTruthy();
    expect(screen.getByTestId("gdb-summary").textContent).toContain("Melhor");
  });
});
