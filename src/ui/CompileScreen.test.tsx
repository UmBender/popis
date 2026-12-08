// @vitest-environment jsdom
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { COMPILE_GROUPS, COMPILE_GROUP_LABELS } from "../compile/causes";
import { generateCompileItem } from "../compile/drill";
import { manualClock, type ManualClock } from "../core/clock";
import { COMPILE_KEY, loadCompileResults, loadCompileSettings } from "../storage/compile";
import { loadEvents } from "../storage/events";
import { memoryStore, type KeyValueStore } from "../storage/history";
import { App } from "./App";
import { CompileScreen } from "./CompileScreen";

// T40 AC-4: Ler o erro screen — numbered lines, click and keyboard (arrows+Enter and 1-4),
// wrong-answer highlight and explanation, 90 s timer, per-group results, popis.compile, compile.read events.

const SEED = 31;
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
    <CompileScreen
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

describe("CompileScreen (AC-4)", () => {
  it("correct line and cause count a hit via clicks and via keyboard arrows + Enter + 1-4", () => {
    const store = memoryStore({
      [COMPILE_KEY]: JSON.stringify({ durationS: 90, groups: ["compilacao", "ubsan"] }),
    });
    setup(store);

    const item0 = generateCompileItem(SEED, 0, ["compilacao", "ubsan"]);
    expect(screen.getByTestId("compile-output").textContent).toBe(item0.caseData.output);
    expect(screen.getByTestId("compile-time").textContent).toBe("90 s");

    // First item answered by two clicks: line then cause.
    fireEvent.click(screen.getByRole("button", { name: `Linha ${String(item0.caseData.line)}` }));
    const choices = screen.getByTestId("compile-choices");
    fireEvent.click(
      within(choices).getByRole("button", {
        name: new RegExp(
          item0.choices[item0.correctChoiceIndex - 1]!.label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        ),
      }),
    );

    expect(screen.getByTestId("compile-score").textContent).toBe("1");
    expect(screen.getByTestId("compile-feedback").getAttribute("data-outcome")).toBe("correct");

    // Second item answered via keyboard: ArrowDown to reach target line, Enter, then shortcut 1-4.
    const item1 = generateCompileItem(SEED, 1, ["compilacao", "ubsan"]);
    expect(screen.getByTestId("compile-output").textContent).toBe(item1.caseData.output);

    const codeArea = screen.getByTestId("compile-code");
    for (let i = 1; i < item1.caseData.line; i++) {
      fireEvent.keyDown(codeArea, { key: "ArrowDown" });
    }
    fireEvent.keyDown(codeArea, { key: "Enter" });
    fireEvent.keyDown(codeArea, { key: String(item1.correctChoiceIndex) });

    expect(screen.getByTestId("compile-score").textContent).toBe("2");
  });

  it("a wrong answer highlights the right line and shows the explanation", () => {
    const store = memoryStore({
      [COMPILE_KEY]: JSON.stringify({ durationS: 90, groups: ["asan"] }),
    });
    setup(store);

    const item0 = generateCompileItem(SEED, 0, ["asan"]);
    const wrongLine = item0.caseData.line === 1 ? 2 : item0.caseData.line - 1;
    const wrongChoice = item0.choices.find((c) => c.id !== item0.caseData.cause)!;

    fireEvent.click(screen.getByRole("button", { name: `Linha ${String(wrongLine)}` }));
    fireEvent.click(
      within(screen.getByTestId("compile-choices")).getByRole("button", {
        name: new RegExp(wrongChoice.label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")),
      }),
    );

    const feedback = screen.getByTestId("compile-feedback");
    expect(feedback.getAttribute("data-outcome")).toBe("wrong");
    expect(feedback.textContent).toContain(item0.caseData.explanation);

    const rightLineBtn = screen.getByRole("button", {
      name: `Linha ${String(item0.caseData.line)}`,
    });
    expect(rightLineBtn.getAttribute("data-correct")).toBe("true");
    expect(screen.getByTestId("compile-score").textContent).toBe("0");

    // Clicking Próximo advances to item 1.
    fireEvent.click(screen.getByRole("button", { name: /Próximo/ }));
    const item1 = generateCompileItem(SEED, 1, ["asan"]);
    expect(screen.getByTestId("compile-output").textContent).toBe(item1.caseData.output);
  });

  it("config page has Duração segmented and collapsed Grupos de erro that persist in popis.compile (T96 AC-3)", () => {
    const store = memoryStore();
    setup(store, false);

    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Maratona");
    expect(screen.getByRole("region", { name: "Configuração" })).toBeTruthy();
    expect(screen.queryByRole("combobox")).toBeNull();
    const durations = within(screen.getByRole("radiogroup", { name: "Duração" }));
    expect(durations.getAllByRole("radio").map((r) => r.closest("label")?.textContent)).toEqual([
      "1 min",
      "1 min 30",
      "2 min",
    ]);
    fireEvent.click(durations.getByRole("radio", { name: "1 min" }));
    expect(loadCompileSettings(store).durationS).toBe(60);

    const details = screen.getByTestId<HTMLDetailsElement>("compile-groups-details");
    expect(details.open).toBe(false);
    expect(details.querySelector("summary")?.textContent).toContain("Grupos de erro");
    expect(details.querySelector("summary")?.textContent).toContain("6 de 6 marcados");
    fireEvent.click(screen.getByText("Grupos de erro"));
    const avisoBox = within(details).getByRole<HTMLInputElement>("checkbox", { name: "Avisos" });
    fireEvent.click(avisoBox);
    expect(loadCompileSettings(store).groups).not.toContain("aviso");
    expect(store.getItem(COMPILE_KEY)).toBeTruthy();
    expect(details.querySelector("summary")?.textContent).toContain("5 de 6 marcados");
    expect(screen.getByRole("group", { name: "Como ler as saídas" })).toBeTruthy();
    expect(screen.getByTestId("compile-summary")).toBeTruthy();
  });

  it("90 s round finishes on fake clock with per-group table and compile.read events", () => {
    const store = memoryStore({
      [COMPILE_KEY]: JSON.stringify({ durationS: 90, groups: ["compilacao", "ubsan"] }),
    });
    setup(store);

    const item0 = generateCompileItem(SEED, 0, ["compilacao", "ubsan"]);
    fireEvent.click(screen.getByRole("button", { name: `Linha ${String(item0.caseData.line)}` }));
    fireEvent.keyDown(window, { key: String(item0.correctChoiceIndex) });

    // Trigger a wrong answer too so wrong list appears in Result.
    const item1 = generateCompileItem(SEED, 1, ["compilacao", "ubsan"]);
    const wrongChoice = item1.choices.find((c) => c.id !== item1.caseData.cause)!;
    fireEvent.click(screen.getByRole("button", { name: `Linha ${String(item1.caseData.line)}` }));
    fireEvent.click(
      within(screen.getByTestId("compile-choices")).getByRole("button", {
        name: new RegExp(wrongChoice.label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")),
      }),
    );

    advance(90_500);

    expect(screen.getByTestId("result")).toBeTruthy();
    expect(screen.getByTestId("compile-group-table")).toBeTruthy();
    expect(screen.getByTestId("compile-wrong-list")).toBeTruthy();
    expect(loadCompileResults(store)).toHaveLength(1);

    const events = loadEvents(store);
    expect(events).toHaveLength(2);
    expect(events.every((e) => e.drill === "compile.read")).toBe(true);
    expect(events[0]?.kc).toBe(`compile.${item0.group}`);
    expect(events[0]?.ok).toBe(true);
    expect(events[1]?.ok).toBe(false);

    // Enter starts a new round from results.
    fireEvent.keyDown(window, { key: "Enter" });
    expect(screen.queryByTestId("result")).toBeNull();
  });

  it("supports skip, restart, Esc exit and opens from the app tree", () => {
    const store = memoryStore();
    render(<App clock={clock} store={store} newSeed={() => SEED} />);

    fireEvent.click(screen.getByRole("radio", { name: "Ler o erro" }));
    expect(screen.getByRole("heading", { level: 1, name: "Maratona" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Ler o erro" }).getAttribute("aria-pressed")).toBe(
      "true",
    );
    start();

    const firstOutput = screen.getByTestId("compile-output").textContent;
    const codeArea = screen.getByTestId("compile-code");
    fireEvent.keyDown(codeArea, { key: "Enter", ctrlKey: true });
    expect(screen.getByTestId("compile-feedback").getAttribute("data-outcome")).toBe("skipped");
    expect(screen.getByTestId("compile-output").textContent).not.toBe(firstOutput);

    // Esc exits the active round and restores the tree.
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.getByRole("radiogroup", { name: "Treinos" })).toBeTruthy();
  });

  it("supports cause-first selection, ArrowUp, keyboard review advance, restart, warning timer, input display and results actions", () => {
    const store = memoryStore({
      [COMPILE_KEY]: JSON.stringify({ durationS: 60, groups: ["veredito"] }),
    });
    const { onBack, newSeed } = setup(store);

    // Pick cause first, then click the line.
    const item0 = generateCompileItem(SEED, 0, ["veredito"]);
    fireEvent.click(
      within(screen.getByTestId("compile-choices")).getByRole("button", {
        name: new RegExp(
          item0.choices[item0.correctChoiceIndex - 1]!.label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        ),
      }),
    );
    expect(screen.getByTestId("compile-step").textContent).toContain("Causa selecionada");
    fireEvent.click(screen.getByRole("button", { name: `Linha ${String(item0.caseData.line)}` }));
    expect(screen.getByTestId("compile-score").textContent).toBe("1");

    // Walk remaining veredito cases until one with input appears, testing ArrowUp, wrong review via Enter, and warning tone.
    const codeArea = screen.getByTestId("compile-code");
    fireEvent.keyDown(codeArea, { key: "ArrowDown" });
    fireEvent.keyDown(codeArea, { key: "ArrowUp" });
    fireEvent.keyDown(codeArea, { key: "a", ctrlKey: true });
    // Ignored key inside select field while running.
    // T76 AC-1: the options panel is gone while the round runs.
    expect(screen.queryByRole("radiogroup", { name: "Duração" })).toBeNull();
    fireEvent.keyDown(codeArea, { key: "1" });

    // Trigger wrong review and advance via keyboard Enter (ignoring unrelated keys).
    const item1 = generateCompileItem(SEED, 1, ["veredito"]);
    const wrongChoice = item1.choices.find((c) => c.id !== item1.caseData.cause)!;
    fireEvent.click(screen.getByRole("button", { name: "Linha 1" }));
    fireEvent.click(
      within(screen.getByTestId("compile-choices")).getByRole("button", {
        name: new RegExp(wrongChoice.label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")),
      }),
    );
    fireEvent.keyDown(codeArea, { key: "x" });
    fireEvent.keyDown(codeArea, { key: "Enter" });
    expect(screen.queryByRole("button", { name: /Próximo/ })).toBeNull();

    // Advance through items until we observe input bar on a verdict case with input.
    let sawInput = screen.queryByTestId("compile-input") !== null;
    for (let i = 0; i < 4 && !sawInput; i++) {
      fireEvent.keyDown(codeArea, { key: "Enter", ctrlKey: true });
      if (screen.queryByTestId("compile-input") !== null) sawInput = true;
    }
    expect(sawInput).toBe(true);

    // Reach <= 10 s remaining for warning tone, then finish and test Escape and Jogar de novo button.
    advance(52_000);
    expect(screen.getByTestId("compile-time").className).toContain("warning");

    // Ctrl+Shift+Enter restarts with a new seed.
    const seedsBefore = newSeed.mock.calls.length;
    fireEvent.keyDown(window, { key: "Enter", ctrlKey: true, shiftKey: true });
    expect(newSeed.mock.calls.length).toBeGreaterThan(seedsBefore);

    // Finish a zero-item round to test empty table/wrong branches and Jogar de novo + Esc.
    fireEvent.click(screen.getByRole("button", { name: "Linha 1" }));
    advance(61_000);
    expect(screen.getByTestId("result")).toBeTruthy();
    expect(screen.queryByTestId("compile-group-table")).toBeNull();
    expect(screen.queryByTestId("compile-wrong-list")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Jogar de novo" }));
    expect(screen.queryByTestId("result")).toBeNull();

    // Finish a second round (so historyScores is non-empty) and exit results with Escape.
    fireEvent.click(screen.getByRole("button", { name: "Linha 1" }));
    advance(61_000);
    expect(screen.getByTestId("result")).toBeTruthy();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByTestId("result")).toBeNull();
    expect(screen.getByRole("region", { name: "Configuração" })).toBeTruthy();
    expect(onBack).not.toHaveBeenCalled();
  });

  it("group cards keep the last checked disabled inside compile-groups-details (T96 AC-3)", () => {
    const { store } = setup(undefined, false);
    const details = screen.getByTestId<HTMLDetailsElement>("compile-groups-details");
    expect(details.open).toBe(false);
    expect(details.querySelector("summary")?.textContent).toContain("Grupos de erro");

    fireEvent.click(details.querySelector("summary")!);
    expect(details.querySelector(".choice-grid")).not.toBeNull();
    expect(details.querySelectorAll("label.choice-card")).toHaveLength(COMPILE_GROUPS.length);

    for (const group of COMPILE_GROUPS.slice(0, -1)) {
      const box = within(details).getByRole<HTMLInputElement>("checkbox", {
        name: COMPILE_GROUP_LABELS[group],
      });
      expect(box.closest("label")?.classList.contains("choice-card")).toBe(true);
      expect(box.disabled).toBe(false);
      fireEvent.click(box);
    }

    const lastGroup = COMPILE_GROUPS[COMPILE_GROUPS.length - 1]!;
    const lastBox = within(details).getByRole<HTMLInputElement>("checkbox", {
      name: COMPILE_GROUP_LABELS[lastGroup],
    });
    expect(loadCompileSettings(store).groups).toEqual([lastGroup]);
    expect(lastBox.checked).toBe(true);
    expect(lastBox.disabled).toBe(true);

    const firstBox = within(details).getByRole<HTMLInputElement>("checkbox", {
      name: COMPILE_GROUP_LABELS[COMPILE_GROUPS[0]],
    });
    fireEvent.click(firstBox);
    expect(firstBox.checked).toBe(true);
    expect(lastBox.disabled).toBe(false);
  });
});
