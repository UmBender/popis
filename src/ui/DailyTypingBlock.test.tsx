// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { manualClock, type ManualClock } from "../core/clock";
import {
  buildDailyTypingBlock,
  DAILY_TYPING_KIND_LABELS,
  DAILY_TYPING_NOTE,
  formatDailyTypingRow,
  type DailyTypingKind,
} from "../stats/daily-typing";
import type { TrainingEvent } from "../stats/event";
import { DAY_MS } from "../stats/summary";
import { selectWeakSpots } from "../stats/weak";
import { loadAdaptiveSettings } from "../storage/adaptive";
import { loadAllEvents, recordEvents } from "../storage/events";
import { memoryStore, type KeyValueStore } from "../storage/history";
import { loadTypingLanguages } from "../storage/typing";
import { typeableLength } from "../typing/engine";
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

function setup(store: KeyValueStore = memoryStore()) {
  const onRunning = vi.fn<(running: boolean) => void>();
  render(
    <DailyScreen
      store={store}
      clock={clock}
      newSeed={() => SEED}
      onChooseItem={vi.fn()}
      onRunning={onRunning}
    />,
  );
  return { store, onRunning };
}

function advance(ms: number) {
  act(() => {
    clock.advance(ms);
    vi.advanceTimersByTime(ms);
  });
}

function box(): HTMLTextAreaElement {
  return screen.getByRole<HTMLTextAreaElement>("textbox", { name: "Digitação do bloco" });
}

function item(): HTMLElement {
  return screen.getByTestId("daily-typing-item");
}

/** What the player types for `text`: Enter auto-indents, so lines 2+ drop their indentation. */
function keysFor(text: string): string {
  return text
    .split("\n")
    .map((line, i) => (i === 0 ? line : line.trimStart()))
    .join("\n");
}

function typeKeys(keys: string) {
  fireEvent.change(box(), { target: { value: keys } });
}

function start() {
  fireEvent.click(screen.getByRole("button", { name: "Começar bloco de digitação" }));
}

function defaultPlan(store: KeyValueStore, minutes = 5) {
  return buildDailyTypingBlock({
    seed: SEED,
    minutes,
    languages: loadTypingLanguages(store),
    weakTargets: [],
  });
}

function textEvent(word: string, iv: number[], i: number): TrainingEvent {
  return {
    at: NOW - DAY_MS - i * 1000,
    drill: "typing.text",
    config: "en-30s",
    kc: "word",
    ok: true,
    timeMs: iv.reduce((a, b) => a + b, 0),
    extra: { seed: 1, i, w: word, iv, bad: [] },
  };
}

describe("daily typing options (T33 AC-4)", () => {
  it("daily screen shows the typing block switch and duration next to the other options", () => {
    setup();
    const options = screen.getByRole("group", { name: "Bloco de digitação" });
    expect(options.closest("[data-panel='options']")).not.toBeNull();
    const toggle = screen.getByRole<HTMLInputElement>("checkbox", { name: "Bloco de digitação" });
    expect(toggle.checked).toBe(true);
    const duration = screen.getByRole<HTMLSelectElement>("combobox", {
      name: "Duração da digitação",
    });
    expect(duration.value).toBe("5");
    expect([...duration.options].map((o) => o.value)).toEqual(
      Array.from({ length: 13 }, (_, i) => String(i + 3)),
    );
    expect([...duration.options].map((o) => o.textContent)).toContain("15 min");
  });

  it("changing the duration saves it in the adaptive settings", () => {
    const { store } = setup();
    fireEvent.change(screen.getByRole("combobox", { name: "Duração da digitação" }), {
      target: { value: "8" },
    });
    expect(loadAdaptiveSettings(store).dailyTyping).toEqual({ enabled: true, minutes: 8 });
  });

  it("turning the block off saves it and hides its start button", () => {
    const { store } = setup();
    const toggle = screen.getByRole("checkbox", { name: "Bloco de digitação" });
    fireEvent.click(toggle);
    expect(loadAdaptiveSettings(store).dailyTyping).toEqual({ enabled: false, minutes: 5 });
    expect(screen.queryByRole("button", { name: "Começar bloco de digitação" })).toBeNull();
    expect(screen.getByRole("button", { name: "Começar treino do dia" })).toBeTruthy();

    fireEvent.click(toggle);
    expect(loadAdaptiveSettings(store).dailyTyping.enabled).toBe(true);
    expect(screen.getByRole("button", { name: "Começar bloco de digitação" })).toBeTruthy();
  });

  it("stored settings set the controls and the block length", () => {
    const store = memoryStore({
      "popis.adaptive.v1": JSON.stringify({ dailyTyping: { enabled: true, minutes: 12 } }),
    });
    setup(store);
    expect(
      screen.getByRole<HTMLSelectElement>("combobox", { name: "Duração da digitação" }).value,
    ).toBe("12");
    start();
    expect(screen.getByTestId("daily-typing-timer").textContent).toBe("12:00");
  });
});

describe("daily typing block screen (T33 AC-2)", () => {
  it("daily screen shows the honest note", () => {
    setup();
    expect(screen.getByTestId("daily-typing-note").textContent).toBe(DAILY_TYPING_NOTE);
  });

  it("starting the block shows the total timer and the first item of the seeded plan", () => {
    const { store, onRunning } = setup();
    const plan = defaultPlan(store);
    start();

    expect(screen.getByTestId("daily-typing-timer").textContent).toBe("5:00");
    const first = plan.items[0]!;
    expect(screen.getByTestId("daily-typing-progress").textContent).toBe(
      `Item 1: ${DAILY_TYPING_KIND_LABELS[first.kind]}`,
    );
    expect(item().getAttribute("data-item-id")).toBe(first.id);
    expect(item().getAttribute("data-kind")).toBe(first.kind);
    expect(item().textContent).toBe(first.text);
    expect(onRunning).toHaveBeenLastCalledWith(true);
    expect(screen.queryByRole("button", { name: "Começar treino do dia" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Começar bloco de digitação" })).toBeNull();

    advance(1_000);
    expect(screen.getByTestId("daily-typing-timer").textContent).toBe("4:59");
    advance(60_000);
    expect(screen.getByTestId("daily-typing-timer").textContent).toBe("3:59");
  });

  it("finishing an item moves to the next one of another kind without leaving the block", () => {
    const { store } = setup();
    const plan = defaultPlan(store);
    start();

    typeKeys(keysFor(plan.items[0]!.text));

    const second = plan.items[1]!;
    expect(second.kind).not.toBe(plan.items[0]!.kind);
    expect(screen.getByTestId("daily-typing-progress").textContent).toBe(
      `Item 2: ${DAILY_TYPING_KIND_LABELS[second.kind]}`,
    );
    expect(item().getAttribute("data-item-id")).toBe(second.id);
    expect(item().textContent).toBe(second.text);
    expect(screen.queryByTestId("daily-typing-summary")).toBeNull();

    typeKeys(keysFor(second.text));
    expect(item().getAttribute("data-item-id")).toBe(plan.items[2]!.id);
  });

  it("wrong keys are marked and backspace removes them", () => {
    const { store } = setup();
    const first = defaultPlan(store).items[0]!;
    start();
    const wrong = first.text.startsWith("#") ? "@" : "#";

    typeKeys(wrong);
    const spans = item().querySelectorAll<HTMLElement>("span[data-mark]");
    expect(spans).toHaveLength(first.text.length);
    expect(spans[0]?.getAttribute("data-mark")).toBe("wrong");
    expect(spans[0]?.classList.contains("mark-wrong")).toBe(true);

    fireEvent.keyDown(box(), { key: "Backspace" });
    expect(item().querySelector("span[data-mark]")?.getAttribute("data-mark")).toBe("pending");
    expect(item().getAttribute("data-item-id")).toBe(first.id);
  });

  it("the block ends when time runs out and shows a summary per kind", () => {
    const { store, onRunning } = setup();
    const first = defaultPlan(store).items[0]!;
    start();
    const wrong = first.text.startsWith("#") ? "@" : "#";
    const typeable = typeableLength(first.text);

    typeKeys(wrong);
    fireEvent.keyDown(box(), { key: "Backspace" });
    advance(10_000);
    typeKeys(keysFor(first.text));
    advance(300_000);

    expect(screen.queryByRole("textbox", { name: "Digitação do bloco" })).toBeNull();
    const rows = screen.getAllByTestId("daily-typing-summary-row");
    expect(rows).toHaveLength(1);
    expect(rows[0]?.getAttribute("data-kind")).toBe(first.kind);
    expect(rows[0]?.textContent).toBe(
      formatDailyTypingRow({
        kind: first.kind,
        items: 1,
        wpm: typeable / 5 / (10_000 / 60_000),
        accuracy: typeable / (typeable + 1),
      }),
    );
    expect(onRunning).toHaveBeenLastCalledWith(false);
    expect(screen.getByRole("button", { name: "Começar bloco de digitação" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Começar treino do dia" })).toBeTruthy();
  });

  it("the block ends early when every item is typed", () => {
    const store = memoryStore({
      "popis.adaptive.v1": JSON.stringify({ dailyTyping: { enabled: true, minutes: 3 } }),
    });
    setup(store);
    const plan = defaultPlan(store, 3);
    expect(plan.items).toHaveLength(12);
    start();

    for (let i = 0; i < plan.items.length; i++) {
      expect(item().getAttribute("data-item-id")).toBe(plan.items[i]!.id);
      typeKeys(keysFor(item().textContent ?? ""));
    }

    const rows = screen.getAllByTestId("daily-typing-summary-row");
    expect(rows.map((r) => r.textContent)).toEqual([
      "Rajada: 6 itens · 0 WPM · 100% de acerto",
      "Código gerado: 6 itens · 0 WPM · 100% de acerto",
    ]);
  });

  it("a block that ends with nothing typed says so", () => {
    setup();
    start();
    advance(300_000);
    const summary = screen.getByTestId("daily-typing-summary");
    expect(summary.textContent).toContain("Nenhum item concluído.");
    expect(screen.queryAllByTestId("daily-typing-summary-row")).toHaveLength(0);
  });

  it("escape cancels the block without a summary", () => {
    const { onRunning } = setup();
    start();
    fireEvent.keyDown(box(), { key: "Escape" });

    expect(screen.queryByRole("textbox", { name: "Digitação do bloco" })).toBeNull();
    expect(screen.queryByTestId("daily-typing-summary")).toBeNull();
    expect(onRunning).toHaveBeenLastCalledWith(false);
    expect(screen.getByRole("button", { name: "Começar bloco de digitação" })).toBeTruthy();
  });

  it("weak spots from the typing history join the rotation", () => {
    const store = memoryStore();
    recordEvents(
      store,
      Array.from({ length: 6 }, (_, k) => textEvent("qu", [200, 400 + k * 10], k)),
      NOW,
    );
    const targets = selectWeakSpots(loadAllEvents(store), NOW).targets;
    expect(targets.length).toBeGreaterThan(0);
    setup(store);
    const plan = buildDailyTypingBlock({
      seed: SEED,
      minutes: 5,
      languages: loadTypingLanguages(store),
      weakTargets: targets,
    });
    const firstThree = plan.items.slice(0, 3);
    expect(firstThree.map((i) => i.kind)).toContain<DailyTypingKind>("weak");
    start();

    for (const planned of firstThree) {
      expect(item().getAttribute("data-item-id")).toBe(planned.id);
      expect(item().getAttribute("data-kind")).toBe(planned.kind);
      typeKeys(keysFor(planned.text));
    }
  });
});

describe("daily typing block keys (T33 AC-2)", () => {
  function firstMark(): string | null {
    return item().querySelector("span[data-mark]")?.getAttribute("data-mark") ?? null;
  }

  it("enter where the item has no newline is marked wrong", () => {
    setup();
    start();
    fireEvent.keyDown(box(), { key: "Enter" });
    expect(firstMark()).toBe("wrong");
  });

  it("tab is swallowed and types nothing", () => {
    setup();
    start();
    expect(fireEvent.keyDown(box(), { key: "Tab" })).toBe(false);
    expect(firstMark()).toBe("pending");
  });

  it("text that arrives at compositionend is typed", () => {
    const { store } = setup();
    const first = defaultPlan(store).items[0]!;
    start();
    box().value = first.text[0]!;
    fireEvent.compositionEnd(box());
    expect(firstMark()).toBe("correct");
    expect(box().value).toBe("");
  });

  it("text typed while a dead key composes waits for compositionend", () => {
    const { store } = setup();
    const first = defaultPlan(store).items[0]!;
    start();
    fireEvent.input(box(), { target: { value: first.text[0]! }, isComposing: true });
    expect(firstMark()).toBe("pending");
  });

  it("clicking the item keeps the typing box focused", () => {
    setup();
    start();
    box().blur();
    fireEvent.click(item());
    expect(document.activeElement).toBe(box());
  });

  it("turning the block off while it runs brings the calculation start back", () => {
    const { onRunning } = setup();
    start();
    // A running block hides the options (T76): leave it before turning it off.
    expect(screen.queryByRole("checkbox", { name: "Bloco de digitação" })).toBeNull();
    fireEvent.keyDown(box(), { key: "Escape" });
    fireEvent.click(screen.getByRole("checkbox", { name: "Bloco de digitação" }));
    expect(screen.queryByTestId("daily-typing-item")).toBeNull();
    expect(onRunning).toHaveBeenLastCalledWith(false);
    expect(screen.getByRole("button", { name: "Começar treino do dia" })).toBeTruthy();
  });

  it("Bloco de digitação renders as Switch without legacy .op label", () => {
    const { store } = setup();
    const toggle = screen.getByRole<HTMLInputElement>("checkbox", { name: "Bloco de digitação" });
    expect(toggle.checked).toBe(true);
    expect(toggle.closest("label")?.classList.contains("switch")).toBe(true);
    expect(toggle.closest(".switch-row")).not.toBeNull();
    expect(document.querySelector("label.op")).toBeNull();

    fireEvent.click(toggle);
    expect(loadAdaptiveSettings(store).dailyTyping.enabled).toBe(false);
  });
});

describe("daily typing block word delete (T120 AC-3)", () => {
  const typedCount = () =>
    [...item().querySelectorAll<HTMLElement>("span[data-mark]")].filter(
      (s) => s.dataset["mark"] !== "pending",
    ).length;

  it.each(["ctrlKey", "altKey", "metaKey"] as const)(
    "daily typing block Ctrl, Alt or Meta+Backspace deletes the last word: %s",
    (modifier) => {
      setup();
      start();
      typeKeys("foo bar");
      expect(typedCount()).toBe(7);

      fireEvent.keyDown(box(), { key: "Backspace", [modifier]: true });

      expect(typedCount()).toBe(4);
    },
  );

  it("daily typing block plain Backspace still deletes one letter", () => {
    setup();
    start();
    typeKeys("foo bar");

    fireEvent.keyDown(box(), { key: "Backspace" });

    expect(typedCount()).toBe(6);
  });
});
