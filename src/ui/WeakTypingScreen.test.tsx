// @vitest-environment jsdom
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { manualClock, type ManualClock } from "../core/clock";
import type { TrainingEvent } from "../stats/event";
import { DAY_MS } from "../stats/summary";
import { loadEvents, recordEvents } from "../storage/events";
import { memoryStore, type KeyValueStore } from "../storage/history";
import { appendTextResult } from "../storage/text-typing";
import { appendTypingResult } from "../storage/typing";
import { saveTypingPace } from "../storage/typing-pace";
import { WEAK_BLOCK_MS, WEAK_BLOCKS_PER_ROUND } from "../typing/weak-round";
import { App } from "./App";
import { WeakTypingScreen } from "./WeakTypingScreen";

const NOW = Date.UTC(2026, 10, 22, 12);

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

function startRound() {
  fireEvent.click(screen.getByRole("button", { name: "Começar" }));
}

function seedWeakStore(store: KeyValueStore = memoryStore()): KeyValueStore {
  const events: TrainingEvent[] = [
    // "qu" is slowest: 6 occurrences with 340 ms median
    ...Array.from({ length: 6 }, (_, k) => ({
      at: NOW - DAY_MS + k * 1000,
      drill: "typing.text" as const,
      config: "en-30s",
      kc: "word",
      ok: true,
      timeMs: 340,
      extra: { seed: 100 + k, i: 0, w: "qu", iv: [340], bad: [] },
    })),
    // "->" is second slowest: 6 occurrences with 290 ms median
    ...Array.from({ length: 6 }, (_, k) => ({
      at: NOW - 2 * DAY_MS + k * 1000,
      drill: "typing.weak" as const,
      config: "weak",
      kc: "typing.ngram.->",
      ok: true,
      timeMs: 290,
      extra: { seed: 200 + k, i: 0, w: "->", iv: [290], bad: [] },
    })),
  ];
  recordEvents(store, events, NOW);
  // Target 60 WPM => targetIntervalMs = 200 ms
  saveTypingPace(store, {
    version: 1,
    enabled: true,
    goal: 0.85,
    targets: { "text:en-30s": 60 },
  });
  return store;
}

function typeOneChar(box: HTMLElement, ch: string, stepMs: number) {
  advance(stepMs);
  fireEvent.change(box, { target: { value: ch } });
}

function typeWord(box: HTMLElement, word: string, stepMs: number) {
  for (const ch of word) {
    typeOneChar(box, ch, stepMs);
  }
  typeOneChar(box, " ", stepMs);
}

describe("WeakTypingScreen", () => {
  it("highlights the focused n-gram", () => {
    const store = seedWeakStore();
    let seed = 10;
    render(
      <WeakTypingScreen
        clock={clock}
        store={store}
        newSeed={() => ++seed}
        onBack={() => {}}
        onOpenText={() => {}}
      />,
    );

    startRound();
    expect(screen.getByTestId("weak-focus").textContent).toBe("qu");
    expect(screen.getByTestId("weak-block").textContent).toBe("1/5");

    const wordsEl = screen.getByTestId("weak-words");
    const highlighted = wordsEl.querySelectorAll('[data-weak-match="true"]');
    expect(highlighted.length).toBeGreaterThanOrEqual(4);
    // Every consecutive highlighted run spells "qu"
    const firstWordWithMatch = Array.from(wordsEl.querySelectorAll(".word")).find(
      (w) => w.querySelector('[data-weak-match="true"]') !== null,
    );
    expect(firstWordWithMatch?.textContent).toContain("qu");

    // Ghost caret starts hidden, appears as fake clock advances, hides when Ritmo-alvo is turned off
    const box = screen.getByRole("textbox", { name: "Texto digitado" });
    expect(wordsEl.querySelector('[data-ghost="true"]')).toBeNull();
    fireEvent.change(box, { target: { value: "a" } });
    advance(500);
    expect(wordsEl.querySelector('[data-ghost="true"]')).not.toBeNull();

    // Esc exits page 2 back to page 1 where Ritmo-alvo lives.
    fireEvent.keyDown(box, { key: "Escape" });
    fireEvent.click(screen.getByRole("checkbox", { name: "Ritmo-alvo" }));
    startRound();
    expect(screen.getByTestId("weak-words").querySelector('[data-ghost="true"]')).toBeNull();
  });

  it("result shows before and after per n-gram", () => {
    const store = seedWeakStore();
    let seed = 10;
    render(
      <WeakTypingScreen
        clock={clock}
        store={store}
        newSeed={() => ++seed}
        onBack={() => {}}
        onOpenText={() => {}}
      />,
    );

    startRound();

    // Block 1: type first two words fast (100 ms/char < 200 ms target) so "qu" graduates -> "->" enters
    const box = screen.getByRole("textbox", { name: "Texto digitado" });
    const firstWords = () =>
      Array.from(screen.getByTestId("weak-words").querySelectorAll(".word"))
        .slice(0, 3)
        .map((w) => w.textContent ?? "");

    for (const w of firstWords()) typeWord(box, w, 100);
    advance(WEAK_BLOCK_MS + 100);

    // Block 1 graduated "qu", so block 2 focuses "->"
    expect(screen.getByTestId("weak-block").textContent).toBe("2/5");
    expect(screen.getByTestId("weak-focus").textContent).toBe("->");
    expect(screen.getByTestId("weak-block-status").textContent).toContain("qu");

    // Remaining 4 blocks: type slower (250 ms/char > 200 ms target) so "->" stays until block 5 ends
    for (let block = 2; block <= WEAK_BLOCKS_PER_ROUND; block++) {
      const currentBox = screen.getByRole("textbox", { name: "Texto digitado" });
      for (const w of firstWords()) typeWord(currentBox, w, 250);
      advance(WEAK_BLOCK_MS + 100);
    }

    // Round finished: result shows before and after per n-gram
    expect(screen.getByTestId("result")).toBeTruthy();
    const table = screen.getByTestId("weak-results-table");
    const rows = within(table).getAllByRole("row").slice(1);
    expect(rows.length).toBe(2);
    expect(rows[0]?.textContent).toContain("qu");
    expect(rows[0]?.textContent).toContain("340 ms");
    expect(rows[0]?.textContent).toContain("100 ms");
    expect(rows[0]?.textContent).toContain("Formado");
    expect(rows[1]?.textContent).toContain("->");
    expect(rows[1]?.textContent).toContain("290 ms");
    expect(rows[1]?.textContent).toContain("250 ms");

    // typing.weak events were persisted with typing.ngram.<ngram>
    const weakEvs = loadEvents(store).filter((e) => e.drill === "typing.weak");
    expect(weakEvs.some((e) => e.kc === "typing.ngram.qu")).toBe(true);
    expect(weakEvs.some((e) => e.kc === "typing.ngram.->")).toBe(true);

    // Play again resets to block 1/5 on page 2
    fireEvent.click(screen.getByRole("button", { name: "Jogar de novo" }));
    expect(screen.getByTestId("weak-block").textContent).toBe("1/5");
    expect(screen.queryByRole("region", { name: "Configuração" })).toBeNull();
  });

  it("no data shows the explanation, disabled Começar, and a link to Texto", () => {
    const store = memoryStore();
    let seed = 1;
    render(<App clock={clock} store={store} newSeed={() => ++seed} narrow={false} />);

    fireEvent.click(screen.getByRole("radio", { name: "Pontos fracos" }));
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Digitação");
    expect(
      within(screen.getByRole("navigation", { name: "Digitação" }))
        .getByRole("button", { name: "Pontos fracos" })
        .getAttribute("aria-pressed"),
    ).toBe("true");
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Começar" }).disabled).toBe(true);

    const empty = screen.getByTestId("weak-empty");
    expect(empty.textContent).toContain("Texto");

    fireEvent.click(within(empty).getByRole("button", { name: /Texto/ }));
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Digitação");
    expect(
      within(screen.getByRole("navigation", { name: "Digitação" }))
        .getByRole("button", { name: "Texto" })
        .getAttribute("aria-pressed"),
    ).toBe("true");
  });

  it("supports keyboard editing, skip, restart, exit and composition", () => {
    const store = seedWeakStore();
    let seed = 10;
    render(
      <WeakTypingScreen
        clock={clock}
        store={store}
        newSeed={() => ++seed}
        onBack={() => {}}
        onOpenText={() => {}}
      />,
    );

    startRound();
    const box = screen.getByRole("textbox", { name: "Texto digitado" });
    fireEvent.click(screen.getByTestId("weak-words"));
    fireEvent.change(box, { target: { value: "xy" } });
    fireEvent.keyDown(box, { key: "Backspace" });
    fireEvent.keyDown(box, { key: "Backspace", ctrlKey: true });
    fireEvent.keyDown(box, { key: "Tab" });
    fireEvent.keyDown(box, { key: "Enter" });
    fireEvent.input(box, { target: { value: "´" }, isComposing: true });
    fireEvent.compositionEnd(box, { currentTarget: { value: "a" } });
    fireEvent.keyDown(box, { key: "Escape" });
    expect(screen.getByRole("region", { name: "Configuração" })).toBeTruthy();

    startRound();
    expect(screen.getByTestId("weak-time").textContent).toBe("30 s");
    const box2 = screen.getByRole("textbox", { name: "Texto digitado" });
    fireEvent.change(box2, { target: { value: "a" } });
    fireEvent.keyDown(box2, { key: "Enter", ctrlKey: true });
    expect(screen.getByTestId("weak-time").textContent).toBe("30 s");

    fireEvent.keyDown(box2, { key: "Enter", ctrlKey: true, shiftKey: true });
    expect(screen.getByTestId("weak-block").textContent).toBe("1/5");
  });

  it("derives target WPM from text/code history, appends lookahead words, and formats missing medians", () => {
    const store = memoryStore();
    // Only one weak error char ("q") with no interval history, plus text & code WPMs and no saved pace target
    recordEvents(
      store,
      [
        {
          at: NOW - DAY_MS,
          drill: "typing.text",
          config: "en-30s",
          kc: "word",
          ok: false,
          timeMs: 100,
          extra: { seed: 1, i: 0, w: "q", iv: [], bad: [["q", "w"]] },
        },
      ],
      NOW,
    );
    appendTextResult(store, {
      version: 1,
      config: "en-30s",
      seed: 1,
      wpm: 50,
      raw: 52,
      accuracy: 0.96,
      chars: { correct: 100, incorrect: 2, extra: 0, missed: 0 },
      timeMs: 30_000,
      finishedAt: NOW - 2 * DAY_MS,
    });
    appendTypingResult(store, {
      version: 1,
      snippetId: "cpp-binary-search",
      language: "cpp",
      seed: 2,
      wpm: 70,
      accuracy: 0.98,
      errors: 1,
      timeMs: 30_000,
      finishedAt: NOW - DAY_MS,
    });

    let seed = 1;
    render(
      <WeakTypingScreen
        clock={clock}
        store={store}
        newSeed={() => ++seed}
        onBack={() => {}}
        onOpenText={() => {}}
      />,
    );

    startRound();

    // Median of [50, 70] = 60 WPM
    expect(screen.getByTestId("weak-target").textContent).toBe("60 WPM");

    // Type 26 words quickly to trigger lookahead word appending
    const box = screen.getByRole("textbox", { name: "Texto digitado" });
    const initialCount = screen.getByTestId("weak-words").querySelectorAll(".word").length;
    for (let i = 0; i < 26; i++) {
      typeOneChar(box, "x", 10);
      typeOneChar(box, " ", 10);
    }
    expect(screen.getByTestId("weak-words").querySelectorAll(".word").length).toBeGreaterThan(
      initialCount,
    );

    // Finish all 5 blocks without typing "q" so afterMedianMs is null ("—") and summary has 1 item ("formado")
    advance(WEAK_BLOCK_MS + 100);
    for (let b = 2; b <= WEAK_BLOCKS_PER_ROUND; b++) {
      typeOneChar(box, "z", 50);
      advance(WEAK_BLOCK_MS + 100);
    }
    expect(screen.getByTestId("result").textContent).toContain("0 de 1 formado");
    expect(screen.getByTestId("weak-results-table").textContent).toContain("—");
  });
});

describe("T87 AC-1..AC-6: WeakTypingScreen config, Seus pontos fracos and two-page flow", () => {
  it("shows GroupTabs, Configuração and Seus pontos fracos (queue, times, Já formados) without extra storage keys", () => {
    const raw = new Map<string, string>();
    const store: KeyValueStore = {
      getItem: (k) => raw.get(k) ?? null,
      setItem: (k, v) => {
        raw.set(k, v);
      },
    };
    seedWeakStore(store);
    const keysBefore = [...raw.keys()].sort();
    const onSelectTab = vi.fn();

    let seed = 10;
    render(
      <WeakTypingScreen
        clock={clock}
        store={store}
        newSeed={() => ++seed}
        onBack={() => {}}
        onOpenText={() => {}}
        onSelectTab={onSelectTab}
      />,
    );

    const form = document.querySelector("form.screen.config.weak-typing");
    expect(form).not.toBeNull();
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Digitação");
    expect(document.querySelector(".typing-lead")?.textContent).toBe(
      "Blocos de 30 s focados nos pares de letras mais lentos e nas teclas com mais erro.",
    );

    const configCard = screen.getByRole("region", { name: "Configuração" });
    expect(configCard.className).toContain("config-card");
    const paceGroup = within(configCard).getByRole("group", { name: "Ritmo" });
    expect(within(paceGroup).getByRole("checkbox", { name: "Ritmo-alvo" })).toBeTruthy();
    expect(within(paceGroup).getByRole("radiogroup", { name: "Meta" })).toBeTruthy();
    expect(within(configCard).getByRole("button", { name: "Começar" })).toBeTruthy();

    expect(screen.queryByRole("region", { name: "Desempenho" })).toBeNull();
    const weakCard = screen.getByRole("region", { name: "Seus pontos fracos" });
    expect(weakCard.className).toContain("perf-card");
    expect(weakCard.textContent).toContain(
      "Escolhidos dos últimos 14 dias. O tempo é o intervalo típico entre as duas teclas.",
    );
    const queue = within(weakCard).getByTestId("weak-queue");
    expect(queue.textContent).toContain("qu");
    expect(queue.textContent).toContain("340 ms");
    expect(queue.textContent).toContain("->");
    expect(queue.textContent).toContain("290 ms");
    expect(within(weakCard).getByTestId("weak-graduated").textContent).toBe(
      "Já formados: nenhum ainda",
    );

    // AC-5: no bare checkboxes and no fieldsets.
    for (const cb of form!.querySelectorAll('input[type="checkbox"]')) {
      expect(cb.closest(".choice-card, .switch")).not.toBeNull();
    }
    expect(form!.querySelectorAll("fieldset")).toHaveLength(0);

    // AC-4: no extra storage keys created.
    expect([...raw.keys()].sort()).toEqual(keysBefore);

    fireEvent.click(screen.getByRole("button", { name: "Texto" }));
    expect(onSelectTab).toHaveBeenCalledWith("text");
  });

  it("updates Já formados after graduating a block and returning with Esc, and opens via Enter", () => {
    const store = seedWeakStore();
    const onRunning = vi.fn();
    let seed = 10;
    render(
      <WeakTypingScreen
        clock={clock}
        store={store}
        newSeed={() => ++seed}
        onBack={() => {}}
        onRunning={onRunning}
        onOpenText={() => {}}
      />,
    );

    // Enter on page 1 opens page 2.
    fireEvent.keyDown(document.body, { key: "Enter" });
    expect(onRunning).toHaveBeenLastCalledWith(true);
    expect(screen.queryByRole("navigation", { name: "Digitação" })).toBeNull();
    expect(document.body.textContent).toContain("O tempo começa na primeira tecla");

    // Esc before first key returns to page 1.
    fireEvent.keyDown(window, { key: "Escape" });
    expect(onRunning).toHaveBeenLastCalledWith(false);
    expect(screen.getByRole("region", { name: "Configuração" })).toBeTruthy();

    // Graduate block 1 ("qu") then Esc during block 2 -> Já formados lists "qu".
    startRound();
    const box = screen.getByRole("textbox", { name: "Texto digitado" });
    const words = Array.from(screen.getByTestId("weak-words").querySelectorAll(".word"))
      .slice(0, 3)
      .map((w) => w.textContent ?? "");
    for (const w of words) typeWord(box, w, 100);
    advance(WEAK_BLOCK_MS + 100);
    expect(screen.getByTestId("weak-block").textContent).toBe("2/5");

    fireEvent.keyDown(screen.getByRole("textbox", { name: "Texto digitado" }), { key: "Escape" });
    expect(onRunning).toHaveBeenLastCalledWith(false);
    expect(screen.getByTestId("weak-graduated").textContent).toContain("Já formados:");
    expect(screen.getByTestId("weak-graduated").textContent).toContain("qu");
  });

  it("Esc from finished weak round restarts and returns to page 1", () => {
    const store = seedWeakStore();
    const onRunning = vi.fn();
    let seed = 10;
    render(
      <WeakTypingScreen
        clock={clock}
        store={store}
        newSeed={() => ++seed}
        onBack={() => {}}
        onRunning={onRunning}
        onOpenText={() => {}}
      />,
    );

    startRound();
    const box = screen.getByRole("textbox", { name: "Texto digitado" });
    for (let b = 1; b <= WEAK_BLOCKS_PER_ROUND; b++) {
      typeOneChar(box, "z", 50);
      advance(WEAK_BLOCK_MS + 100);
    }
    expect(screen.getByTestId("result")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Configurar" })).toBeTruthy();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(onRunning).toHaveBeenLastCalledWith(false);
    expect(screen.getByRole("region", { name: "Configuração" })).toBeTruthy();
  });

  it("lists multiple graduated n-grams separated by commas in Já formados", () => {
    const store = seedWeakStore();
    recordEvents(
      store,
      Array.from({ length: 6 }, (_, k) => ({
        at: NOW - 3 * DAY_MS + k * 1000,
        drill: "typing.text" as const,
        config: "en-30s",
        kc: "word",
        ok: true,
        timeMs: 250,
        extra: { seed: 300 + k, i: 0, w: "pr", iv: [250], bad: [] },
      })),
      NOW,
    );
    let seed = 10;
    render(
      <WeakTypingScreen
        clock={clock}
        store={store}
        newSeed={() => ++seed}
        onBack={() => {}}
        onOpenText={() => {}}
      />,
    );

    startRound();
    const box = screen.getByRole("textbox", { name: "Texto digitado" });
    for (let b = 1; b <= 2; b++) {
      const words = Array.from(screen.getByTestId("weak-words").querySelectorAll(".word"))
        .slice(0, 3)
        .map((w) => w.textContent ?? "");
      for (const w of words) typeWord(box, w, 100);
      advance(WEAK_BLOCK_MS + 100);
    }
    expect(screen.getByTestId("weak-block").textContent).toBe("3/5");

    fireEvent.keyDown(box, { key: "Escape" });
    expect(screen.getByTestId("weak-graduated").textContent).toBe("Já formados: qu, ->");
  });
});
