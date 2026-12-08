// @vitest-environment jsdom
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { manualClock, type ManualClock } from "../core/clock";
import { loadEvents } from "../storage/events";
import { memoryStore, type KeyValueStore } from "../storage/history";
import { WA_KEY, appendWaResult, loadWaResults, loadWaSettings } from "../storage/wa";
import { WA_CLASSES, WA_CLASS_LABELS } from "../wa/classes";
import { generateWaItem } from "../wa/drill";
import { App } from "./App";
import { WaScreen } from "./WaScreen";

// T41 AC-4: Caça ao WA screen — shared T40 line & class pickers, untimed 5-case round with
// stopwatch, counterexample + wrong/expected output + fix diff on answer, popis.wa & wa.hunt events.

const SEED = 41;
const DAY_MS = 86_400_000;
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

const start = () => {
  fireEvent.click(screen.getByRole("button", { name: "Começar" }));
};

// T96 AC-1: the round opens on page 2 after Começar; `begin = false` stays on the config page.
function setup(store: KeyValueStore = memoryStore(), begin = true) {
  const onRunning = vi.fn();
  const onBack = vi.fn();
  let seed = SEED;
  const newSeed = vi.fn(() => {
    const s = seed;
    seed += 1;
    return s;
  });
  render(
    <WaScreen
      clock={clock}
      store={store}
      newSeed={newSeed}
      onBack={onBack}
      onRunning={onRunning}
    />,
  );
  if (begin) start();
  return { store, onRunning, onBack, newSeed };
}

function escapeRe(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

describe("WaScreen (AC-4)", () => {
  it("correct and wrong answers reveal breaking input, wrong vs expected output and fix diff", () => {
    const store = memoryStore({
      [WA_KEY]: JSON.stringify({ classes: ["overflow", "borda"] }),
    });
    setup(store);

    const item0 = generateWaItem(SEED, 0, ["overflow", "borda"]);
    expect(screen.getByTestId("wa-progress").textContent).toBe("1/5");
    expect(screen.getByTestId("wa-time").textContent).toBe("0 s");
    expect(screen.getByTestId("wa-statement").textContent).toContain(item0.caseData.statement);
    expect(screen.getByTestId("wa-sample").textContent).toContain(
      item0.caseData.sample_input.trim(),
    );

    // Answer item 0 correctly via two clicks: line then class.
    fireEvent.click(screen.getByRole("button", { name: `Linha ${String(item0.caseData.line)}` }));
    expect(screen.getByTestId("wa-step").textContent).toContain(
      `Linha ${String(item0.caseData.line)}`,
    );
    fireEvent.click(
      within(screen.getByTestId("wa-choices")).getByRole("button", {
        name: new RegExp(escapeRe(item0.choices[item0.correctChoiceIndex - 1]!.label)),
      }),
    );

    expect(screen.getByTestId("wa-score").textContent).toBe("1");
    const feedback0 = screen.getByTestId("wa-feedback");
    expect(feedback0.getAttribute("data-outcome")).toBe("correct");
    expect(screen.getByTestId("wa-breaking-input").textContent).toBe(
      item0.caseData.breaking_input.trimEnd(),
    );
    expect(screen.getByTestId("wa-wrong-output").textContent).toBe(
      item0.caseData.wrong_output.trimEnd(),
    );
    expect(screen.getByTestId("wa-expected-output").textContent).toBe(
      item0.caseData.expected_output.trimEnd(),
    );
    expect(screen.getByTestId("wa-diff").textContent).toContain("-");
    expect(screen.getByTestId("wa-diff").textContent).toContain("+");

    // Advance to item 1 via button.
    fireEvent.click(screen.getByRole("button", { name: /Próximo/ }));
    const item1 = generateWaItem(SEED, 1, ["overflow", "borda"]);
    expect(screen.getByTestId("wa-progress").textContent).toBe("2/5");

    // Answer item 1 wrongly: highlights correct line/class and reveals counterexample + explanation.
    const wrongLine = item1.caseData.line === 1 ? 2 : item1.caseData.line - 1;
    const wrongChoice = item1.choices.find((c) => c.id !== item1.caseData.class)!;
    fireEvent.click(screen.getByRole("button", { name: `Linha ${String(wrongLine)}` }));
    fireEvent.click(
      within(screen.getByTestId("wa-choices")).getByRole("button", {
        name: new RegExp(escapeRe(wrongChoice.label)),
      }),
    );

    const feedback1 = screen.getByTestId("wa-feedback");
    expect(feedback1.getAttribute("data-outcome")).toBe("wrong");
    expect(feedback1.textContent).toContain(item1.caseData.explanation);
    expect(
      screen
        .getByRole("button", { name: `Linha ${String(item1.caseData.line)}` })
        .getAttribute("data-correct"),
    ).toBe("true");
    expect(
      screen.getByRole("button", { name: `Linha ${String(wrongLine)}` }).getAttribute("data-wrong"),
    ).toBe("true");
    expect(screen.getByTestId("wa-breaking-input").textContent).toBe(
      item1.caseData.breaking_input.trimEnd(),
    );
  });

  it("supports keyboard arrows + Enter + 1-4, class-first pick, skip, restart, Esc exit and 5-case completion with wa.hunt events", () => {
    const store = memoryStore({
      [WA_KEY]: JSON.stringify({ classes: ["overflow", "stl", "limite"] }),
    });
    const { onBack, newSeed } = setup(store);
    const activeClasses = ["overflow", "stl", "limite"] as const;

    // Case 1: keyboard navigation (ArrowDown, ArrowUp, ArrowDown to target line, Enter, then shortcut 1-4).
    const item0 = generateWaItem(SEED, 0, activeClasses);
    const codeArea = screen.getByTestId("wa-code");
    fireEvent.keyDown(codeArea, { key: "ArrowDown" });
    fireEvent.keyDown(codeArea, { key: "ArrowUp" });
    for (let i = 1; i < item0.caseData.line; i++) {
      fireEvent.keyDown(codeArea, { key: "ArrowDown" });
    }
    fireEvent.keyDown(codeArea, { key: "Enter" });
    advance(2_100);
    expect(screen.getByTestId("wa-time").textContent).toBe("2 s");
    fireEvent.keyDown(codeArea, { key: String(item0.correctChoiceIndex) });
    expect(screen.getByTestId("wa-feedback").getAttribute("data-outcome")).toBe("correct");

    // Ignored key during review, then Space/Enter advances.
    fireEvent.keyDown(window, { key: "x" });
    fireEvent.keyDown(window, { key: "Enter" });
    expect(screen.getByTestId("wa-progress").textContent).toBe("2/5");

    // Case 2: class-first selection, then line click, then advance.
    const item1 = generateWaItem(SEED, 1, activeClasses);
    fireEvent.keyDown(window, { key: String(item1.correctChoiceIndex) });
    expect(screen.getByTestId("wa-step").textContent).toContain("Classe selecionada");
    fireEvent.click(screen.getByRole("button", { name: `Linha ${String(item1.caseData.line)}` }));
    expect(screen.getByTestId("wa-score").textContent).toBe("2");
    fireEvent.keyDown(window, { key: " " });

    // Case 3: skipped via Ctrl+Enter.
    fireEvent.keyDown(window, { key: "Enter", ctrlKey: true });
    expect(screen.getByTestId("wa-feedback").getAttribute("data-outcome")).toBe("skipped");
    expect(screen.getByTestId("wa-progress").textContent).toBe("4/5");

    // Case 4: wrong answer + advance.
    const item3 = generateWaItem(SEED, 3, activeClasses);
    const wrongChoice = item3.choices.find((c) => c.id !== item3.caseData.class)!;
    fireEvent.click(screen.getByRole("button", { name: "Linha 1" }));
    fireEvent.click(
      within(screen.getByTestId("wa-choices")).getByRole("button", {
        name: new RegExp(escapeRe(wrongChoice.label)),
      }),
    );
    fireEvent.keyDown(window, { key: "Enter" });
    expect(screen.getByTestId("wa-progress").textContent).toBe("5/5");

    // Case 5: answer and advance via "Ver resultado" button to finish the round.
    const item4 = generateWaItem(SEED, 4, activeClasses);
    fireEvent.click(screen.getByRole("button", { name: `Linha ${String(item4.caseData.line)}` }));
    fireEvent.keyDown(window, { key: String(item4.correctChoiceIndex) });
    fireEvent.click(screen.getByRole("button", { name: /Ver resultado/ }));

    expect(screen.getByTestId("result")).toBeTruthy();
    expect(screen.getByTestId("wa-final-score").textContent).toContain("3/5");
    expect(screen.getByTestId("wa-class-table")).toBeTruthy();
    expect(screen.getByTestId("wa-wrong-list")).toBeTruthy();
    expect(loadWaResults(store)).toHaveLength(1);

    const events = loadEvents(store);
    expect(events).toHaveLength(5);
    expect(events.every((e) => e.drill === "wa.hunt")).toBe(true);
    expect(events[0]?.kc).toBe(`wa.${item0.bugClass}`);
    expect(events[0]?.ok).toBe(true);
    expect(events[2]?.extra["skipped"]).toBe(true);
    expect(events[3]?.ok).toBe(false);

    // Enter starts a new round from results.
    fireEvent.keyDown(window, { key: "Enter" });
    expect(screen.queryByTestId("result")).toBeNull();

    // Ctrl+Shift+Enter restarts with a new seed, Esc exits active round, Ctrl+a ignored.
    const seedsBefore = newSeed.mock.calls.length;
    fireEvent.click(screen.getByRole("button", { name: "Linha 1" }));
    fireEvent.keyDown(window, { key: "a", ctrlKey: true });
    fireEvent.keyDown(window, { key: "Enter", ctrlKey: true, shiftKey: true });
    expect(newSeed.mock.calls.length).toBeGreaterThan(seedsBefore);

    // Complete a second round by skipping all 5 (zero wrong items branch), then Esc from results.
    for (let i = 0; i < 5; i++) {
      fireEvent.keyDown(screen.getByTestId("wa-code"), { key: "Enter", ctrlKey: true });
    }
    expect(screen.getByTestId("result")).toBeTruthy();
    expect(screen.queryByTestId("wa-wrong-list")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Jogar de novo" }));
    expect(screen.queryByTestId("result")).toBeNull();

    for (let i = 0; i < 5; i++) {
      fireEvent.keyDown(screen.getByTestId("wa-code"), { key: "Enter", ctrlKey: true });
    }
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByTestId("result")).toBeNull();
    expect(screen.getByRole("region", { name: "Configuração" })).toBeTruthy();
    expect(onBack).not.toHaveBeenCalled();
  });

  it("config card shows the 8 bug classes open with N de 8 marcados and persists in popis.wa (T96 AC-4)", () => {
    const store = memoryStore();
    render(<App clock={clock} store={store} newSeed={() => SEED} />);

    fireEvent.click(screen.getByRole("radio", { name: "Caça ao WA" }));
    expect(screen.getByRole("heading", { level: 1, name: "Maratona" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Caça ao WA" }).getAttribute("aria-pressed")).toBe(
      "true",
    );

    const card = within(screen.getByRole("region", { name: "Configuração" }));
    expect(screen.queryByTestId("wa-classes-details")).toBeNull();
    expect(card.getAllByRole("checkbox")).toHaveLength(WA_CLASSES.length);
    expect(card.getByText(/8 de 8 marcados/)).toBeTruthy();
    fireEvent.click(card.getByRole("checkbox", { name: "Armadilha da STL" }));
    expect(loadWaSettings(store).classes).not.toContain("stl");
    expect(store.getItem(WA_KEY)).toBeTruthy();
    expect(card.getByText(/7 de 8 marcados/)).toBeTruthy();
    expect(screen.getByRole("group", { name: "Checklist antes de submeter" })).toBeTruthy();

    // Start the round, pick line 1, then Esc restores the tree and the config page.
    start();
    fireEvent.click(screen.getByRole("button", { name: "Linha 1" }));
    expect(screen.queryByRole("radiogroup", { name: "Treinos" })).toBeNull();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.getByRole("radiogroup", { name: "Treinos" })).toBeTruthy();
    expect(screen.getByRole("region", { name: "Configuração" })).toBeTruthy();
  });

  it("class cards keep the last checked disabled in the config card (T96 AC-4)", () => {
    const { store } = setup(undefined, false);
    const card = within(screen.getByRole("region", { name: "Configuração" }));
    expect(
      card.getByRole("group", { name: "Classes de bug" }).querySelector(".choice-grid"),
    ).not.toBeNull();

    for (const bugClass of WA_CLASSES.slice(0, -1)) {
      const box = card.getByRole<HTMLInputElement>("checkbox", {
        name: WA_CLASS_LABELS[bugClass],
      });
      expect(box.closest("label")?.classList.contains("choice-card")).toBe(true);
      expect(box.disabled).toBe(false);
      fireEvent.click(box);
    }

    const lastClass = WA_CLASSES[WA_CLASSES.length - 1]!;
    const lastBox = card.getByRole<HTMLInputElement>("checkbox", {
      name: WA_CLASS_LABELS[lastClass],
    });
    expect(loadWaSettings(store).classes).toEqual([lastClass]);
    expect(lastBox.checked).toBe(true);
    expect(lastBox.disabled).toBe(true);
    expect(card.getByText(/1 de 8 marcados/)).toBeTruthy();

    const firstBox = card.getByRole<HTMLInputElement>("checkbox", {
      name: WA_CLASS_LABELS[WA_CLASSES[0]],
    });
    fireEvent.click(firstBox);
    expect(firstBox.checked).toBe(true);
    expect(lastBox.disabled).toBe(false);
  });

  it("performance block measures complete 5/5 rounds in seconds and notes incomplete rounds (T96 AC-5)", () => {
    const now = clock.wallTime();
    const store = memoryStore();
    const round = (seed: number, correct: number, elapsedMs: number, finishedAt: number) => ({
      version: 1 as const,
      seed,
      count: 5,
      correct,
      wrong: 5 - correct,
      skipped: 0,
      elapsedMs,
      finishedAt,
    });
    appendWaResult(store, round(1, 3, 12_000, now - 3 * DAY_MS));
    appendWaResult(store, round(2, 5, 40_000, now - 2 * DAY_MS));
    appendWaResult(store, round(3, 5, 22_000, now));
    setup(store, false);

    const summary = screen.getByTestId("wa-summary");
    expect(summary.textContent).toContain("Melhor22s");
    expect(summary.textContent).toContain("Média das últimas 1031s");
    expect(
      within(summary).getByRole("img", { name: "Segundos nas últimas 30 rodadas" }),
    ).toBeTruthy();
    expect(within(summary).getByTestId("perf-note").textContent).toContain("1 rodada incompleta");
    expect(summary.textContent).not.toContain("12s");
  });
});
