// @vitest-environment jsdom
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { manualClock, type ManualClock } from "../core/clock";
import { generateRegexItem } from "../regex/drill";
import {
  generateRegexItemForLevel,
  REGEX_LEVELS,
  REGEX_LEVEL_NAMES,
  REGEX_LEVEL_TIP_ITEMS,
} from "../regex/levels";
import { REGEX_ROUND_LENGTH } from "../regex/round";
import { DAY_MS } from "../stats/summary";
import { DEFAULT_ADAPTIVE_SETTINGS, loadAdaptiveSettings } from "../storage/adaptive";
import { loadEvents, recordEvents } from "../storage/events";
import { memoryStore, type KeyValueStore } from "../storage/history";
import {
  appendRegexResult,
  loadRegexResults,
  loadRegexSettings,
  REGEX_KEY,
  REGEX_RESULTS_KEY,
  saveRegexSettings,
} from "../storage/regex";
import { App } from "./App";
import type { RegexPracticeFocus } from "./regex/PracticeDrill";
import { RegexScreen } from "./RegexScreen";

// T45 AC-5 & T100 AC-1..AC-9: Regex Prática screen with 5 cumulative levels + Todos,
// LevelPicker tooltips, auto-level, ephemeral focused practice, and v2 isolated metrics.

const SEED = 31;
let clock: ManualClock;

beforeEach(() => {
  vi.useFakeTimers();
  clock = manualClock();
});

afterEach(() => {
  vi.useRealTimers();
});

function flushFrame(ms = 20) {
  act(() => {
    clock.advance(ms);
    vi.advanceTimersByTime(ms);
  });
}

function setup(
  store: KeyValueStore = memoryStore(),
  start = true,
  extra?: {
    readonly practiceFocus?: RegexPracticeFocus | null;
    readonly onExitPractice?: () => void;
    readonly onProgress?: (sectionId: "regex-practice") => void;
  },
) {
  const onLearn = vi.fn();
  const onRunning = vi.fn();
  const onBack = vi.fn();
  const onProgress = extra?.onProgress ?? vi.fn();
  const rendered = render(
    <RegexScreen
      drill="practice"
      clock={clock}
      store={store}
      newSeed={() => SEED}
      onBack={onBack}
      onRunning={onRunning}
      onLearn={onLearn}
      onProgress={onProgress}
      practiceFocus={extra?.practiceFocus}
      onExitPractice={extra?.onExitPractice}
    />,
  );
  if (start) startRound();
  return { store, onLearn, onRunning, onBack, onProgress, unmount: rendered.unmount };
}

function startRound() {
  fireEvent.click(screen.getByRole("button", { name: "Começar" }));
}

const regexInput = () =>
  screen.getByRole<HTMLInputElement>("textbox", { name: "Expressão regular" });

describe("RegexScreen Practice mode (T45, T100)", () => {
  it("live highlight updates on each key", () => {
    setup(memoryStore(), true, {
      practiceFocus: { title: "Casar", dialect: "python", kinds: ["casar"] },
    });

    const item0 = generateRegexItem(SEED, 0, "python", ["casar"]);
    expect(item0.kind).toBe("casar");

    const box = regexInput();
    fireEvent.change(box, { target: { value: "." } });
    flushFrame();
    expect(screen.getAllByTestId("regex-match-span").length).toBeGreaterThan(0);

    fireEvent.change(box, { target: { value: item0.canonical } });
    flushFrame();
    const lines = screen.getAllByTestId("regex-line");
    expect(lines.length).toBeGreaterThanOrEqual(6);
    expect(lines.every((el) => el.textContent?.includes("✓"))).toBe(true);
  });

  it("Enter is accepted only when every line is right", () => {
    setup(memoryStore(), true, {
      practiceFocus: { title: "Casar", dialect: "python", kinds: ["casar"] },
    });

    const item0 = generateRegexItem(SEED, 0, "python", ["casar"]);
    const item1 = generateRegexItem(SEED, 1, "python", ["casar"]);

    const box = regexInput();
    fireEvent.change(box, { target: { value: ".*" } });
    flushFrame();
    fireEvent.keyDown(box, { key: "Enter" });

    // Still on item 1 of 5 with feedback explaining it is not right yet.
    expect(screen.getByTestId("regex-progress").textContent).toBe("1 / 5");
    expect(screen.getByTestId("regex-prompt").textContent).toBe(item0.prompt);
    expect(screen.getByTestId("regex-feedback")).toBeTruthy();

    // Now enter the canonical regex -> accepted and advances to item 2 of 5.
    fireEvent.change(box, { target: { value: item0.canonical } });
    fireEvent.keyDown(box, { key: "Enter" });
    expect(screen.getByTestId("regex-progress").textContent).toBe("2 / 5");
    expect(screen.getByTestId("regex-prompt").textContent).toBe(item1.prompt);
  });

  it("syntax error is shown without crashing", () => {
    setup(memoryStore(), true, {
      practiceFocus: { title: "Casar ERE", dialect: "ere", kinds: ["casar"] },
    });

    const box = regexInput();
    fireEvent.change(box, { target: { value: "(abc" } });
    flushFrame();
    expect(screen.getByTestId("regex-error").textContent).toMatch(/Parêntese/);

    // Dialect-specific error in grep -E.
    fireEvent.change(box, { target: { value: "\\d+" } });
    flushFrame();
    expect(screen.getByTestId("regex-error").textContent).toMatch(/grep -E/);

    // Pressing Enter while syntax is invalid does not crash or advance.
    fireEvent.keyDown(box, { key: "Enter" });
    expect(screen.getByTestId("regex-progress").textContent).toBe("1 / 5");
  });

  it("skip shows the canonical regex", () => {
    setup(memoryStore(), true, {
      practiceFocus: { title: "Casar", dialect: "python", kinds: ["casar"] },
    });

    const item0 = generateRegexItem(SEED, 0, "python", ["casar"]);
    fireEvent.click(screen.getByRole("button", { name: "Pular" }));

    expect(screen.getByTestId("regex-canonical").textContent).toContain(item0.canonical);
    expect(screen.getByTestId("regex-progress").textContent).toBe("1 / 5");

    // Clicking Próximo advances to item 2.
    fireEvent.click(screen.getByRole("button", { name: "Próximo" }));
    expect(screen.getByTestId("regex-progress").textContent).toBe("2 / 5");
  });

  it("completes a 5-item Todos round across item kinds, saves v2 result, and records leveled T22 events", () => {
    const store = memoryStore({
      [REGEX_KEY]: JSON.stringify({ version: 2, dialect: "python", level: "all" }),
    });
    setup(store);

    for (let i = 0; i < REGEX_ROUND_LENGTH; i++) {
      const item = generateRegexItemForLevel(SEED, i, "python", "all");
      act(() => {
        clock.advance(2000);
        vi.advanceTimersByTime(2000);
      });

      if (item.kind === "casar" || item.kind === "extrair") {
        const box = regexInput();
        if (i === 0) {
          fireEvent.change(box, { target: { value: "nope-never-matches" } });
          fireEvent.keyDown(box, { key: "Enter" });
        }
        fireEvent.change(box, { target: { value: item.canonical } });
        flushFrame();
        fireEvent.keyDown(box, { key: "Enter" });
      } else if (item.kind === "trocar") {
        const box = regexInput();
        const replBox = screen.getByRole<HTMLInputElement>("textbox", { name: "Substituição" });
        fireEvent.change(box, { target: { value: item.canonical } });
        fireEvent.change(replBox, { target: { value: item.canonicalReplacement } });
        flushFrame();
        fireEvent.keyDown(replBox, { key: "Enter" });
      } else {
        const boxes = screen.getAllByRole<HTMLInputElement>("checkbox", { name: /Linha \d/ });
        item.expected.forEach((shouldMatch, idx) => {
          if (shouldMatch && boxes[idx] !== undefined) fireEvent.click(boxes[idx]);
        });
        fireEvent.click(screen.getByRole("button", { name: "Conferir" }));
      }
    }

    expect(screen.getByTestId("result")).toBeTruthy();
    const table = screen.getByTestId("regex-result-table");
    expect(within(table).getAllByRole("row")).toHaveLength(6);

    const events = loadEvents(store);
    expect(events).toHaveLength(5);
    expect(events.every((e) => e.drill === "regex.practice" && e.config === "all")).toBe(true);
    const saved = loadRegexResults(store);
    expect(saved).toHaveLength(1);
    expect(saved[0]?.version).toBe(2);
    expect(saved[0]?.level).toBe("all");
  });

  it("renders page 1 config with GroupTabs, Segmented Dialeto, LevelPicker 1..5 + Todos without collapsed kinds, collapsed Referência rápida, and opens page 2", () => {
    const { store, onRunning } = setup(memoryStore(), false);
    expect(document.querySelector("form.screen.config.regex")).not.toBeNull();
    expect(screen.getByRole("heading", { level: 1, name: "Regex" })).toBeTruthy();
    expect(
      within(screen.getByRole("navigation", { name: "Regex" }))
        .getByRole("button", { name: "Prática" })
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
    expect(screen.queryByTestId("regex-progress")).toBeNull();
    expect(screen.queryByTestId("regex-kinds-details")).toBeNull();

    const levelGroup = screen.getByRole("radiogroup", { name: "Nível" });
    const radios = within(levelGroup).getAllByRole<HTMLInputElement>("radio");
    expect(radios).toHaveLength(6);
    expect(radios[0]?.checked).toBe(true);
    expect(
      screen.getByRole<HTMLInputElement>("checkbox", { name: "Nível automático" }).checked,
    ).toBe(false);

    const dialectGroup = screen.getByRole("radiogroup", { name: "Dialeto" });
    expect(
      within(dialectGroup).getByRole<HTMLInputElement>("radio", { name: "Python re" }).checked,
    ).toBe(true);
    fireEvent.click(within(dialectGroup).getByRole("radio", { name: "grep -E" }));
    expect(loadRegexSettings(store).dialect).toBe("ere");

    fireEvent.keyDown(document.body, { key: "Enter" });
    expect(onRunning).toHaveBeenLastCalledWith(true);
    expect(screen.queryByRole("navigation", { name: "Regex" })).toBeNull();
    expect(screen.queryByRole("region", { name: "Configuração" })).toBeNull();
    expect(document.body.textContent).toContain("O tempo começa na primeira tecla");
  });

  it("shows level names and reveals added families on hover and keyboard focus", () => {
    setup(memoryStore(), false);
    const levelGroup = screen.getByRole("radiogroup", { name: "Nível" });

    const level2 = within(levelGroup).getByRole("radio", {
      name: `2 · ${REGEX_LEVEL_NAMES[2]}`,
    });
    fireEvent.mouseEnter(level2.closest("label") ?? level2);
    const tipHover = screen.getByTestId("regex-level-tip");
    expect(tipHover.getAttribute("role")).toBe("tooltip");
    expect(tipHover.textContent).toContain("O nível 2 acrescenta");
    expect(tipHover.textContent).toContain(REGEX_LEVEL_TIP_ITEMS[2][0]?.text ?? "");
    fireEvent.mouseLeave(level2.closest("label") ?? level2);
    expect(screen.queryByTestId("regex-level-tip")).toBeNull();

    const level5 = within(levelGroup).getByRole("radio", {
      name: `5 · ${REGEX_LEVEL_NAMES[5]}`,
    });
    fireEvent.focus(level5);
    const tipFocus = screen.getByTestId("regex-level-tip");
    expect(tipFocus.textContent).toContain("O nível 5 acrescenta");
    expect(tipFocus.textContent).toContain(REGEX_LEVEL_TIP_ITEMS[5][0]?.text ?? "");
    fireEvent.blur(level5);
    expect(screen.queryByTestId("regex-level-tip")).toBeNull();
  });

  it("allows selecting any level 1..5 or Todos freely and persists in popis.regex", () => {
    const store = memoryStore();
    render(<App clock={clock} store={store} newSeed={() => SEED} />);

    fireEvent.click(screen.getByRole("radio", { name: "Prática" }));
    expect(screen.getByRole("heading", { level: 1, name: "Regex" })).toBeTruthy();
    const levelGroup = screen.getByRole("radiogroup", { name: "Nível" });

    for (const lv of REGEX_LEVELS) {
      const radio = within(levelGroup).getByRole<HTMLInputElement>("radio", {
        name: `${String(lv)} · ${REGEX_LEVEL_NAMES[lv]}`,
      });
      expect(radio.disabled).toBe(false);
      fireEvent.click(radio);
      expect(loadRegexSettings(store).level).toBe(lv);
    }

    fireEvent.click(within(levelGroup).getByRole("radio", { name: "Todos" }));
    expect(loadRegexSettings(store).level).toBe("all");
  });

  it("focused practice draws only lesson kinds with lesson dialect, shows Praticando banner and Voltar aos níveis, and skips saving results/events", () => {
    const store = memoryStore({
      [REGEX_KEY]: JSON.stringify({ version: 2, dialect: "python", level: 4 }),
    });
    const onExit = vi.fn();
    setup(store, false, {
      practiceFocus: { title: "sed -E 's/…/…/g'", dialect: "ere", kinds: ["trocar"] },
      onExitPractice: onExit,
    });

    expect(screen.getByTestId("regex-practice-focus").textContent).toContain(
      "Praticando: sed -E 's/…/…/g'",
    );
    expect(screen.queryByRole("checkbox", { name: "Nível automático" })).toBeNull();
    expect(screen.queryByRole("radiogroup", { name: "Nível" })).toBeNull();
    expect(screen.queryByRole("radiogroup", { name: "Dialeto" })).toBeNull();

    startRound();
    const expected = generateRegexItem(SEED, 0, "ere", ["trocar"]);
    expect(screen.getByTestId("regex-prompt").textContent).toBe(expected.prompt);
    expect(screen.getByTestId("regex-dialect-badge").textContent).toBe("grep -E");
    expect(screen.getByTestId("regex-mode-badge").textContent).toBe("sed -E");

    for (let i = 0; i < REGEX_ROUND_LENGTH; i++) {
      fireEvent.click(screen.getByRole("button", { name: "Pular" }));
      fireEvent.click(screen.getByRole("button", { name: "Próximo" }));
    }

    expect(screen.getByTestId("result")).toBeTruthy();
    expect(loadRegexResults(store)).toEqual([]);
    expect(loadEvents(store)).toEqual([]);
    expect(loadRegexSettings(store)).toEqual({ version: 2, dialect: "python", level: 4 });

    fireEvent.click(screen.getByRole("button", { name: "Configurar" }));
    fireEvent.click(screen.getByRole("button", { name: "Voltar aos níveis" }));
    expect(onExit).toHaveBeenCalledTimes(1);
  });

  it("disables auto-level in Todos and updates saved level on round finish when auto-level is enabled", () => {
    const store = memoryStore({
      [REGEX_KEY]: JSON.stringify({ version: 2, dialect: "python", level: "all" }),
    });
    store.setItem(
      "popis.adaptive.v1",
      JSON.stringify({
        ...DEFAULT_ADAPTIVE_SETTINGS,
        autoLevel: { ...DEFAULT_ADAPTIVE_SETTINGS.autoLevel, "regex-practice": true },
      }),
    );
    const first = setup(store, false);

    const autoDisabled = screen.getByRole<HTMLInputElement>("checkbox", {
      name: "Nível automático",
    });
    expect(autoDisabled.disabled).toBe(true);
    expect(autoDisabled.checked).toBe(false);

    startRound();
    for (let i = 0; i < REGEX_ROUND_LENGTH; i++) {
      fireEvent.click(screen.getByRole("button", { name: "Pular" }));
      fireEvent.click(screen.getByRole("button", { name: "Próximo" }));
    }
    expect(loadRegexSettings(store).level).toBe("all");
    expect(loadRegexResults(store)[0]?.level).toBe("all");
    expect(loadEvents(store)[0]?.config).toBe("all");
    first.unmount();

    const now = clock.wallTime();
    const autoStore = memoryStore({
      [REGEX_KEY]: JSON.stringify({ version: 2, dialect: "python", level: 4 }),
    });
    setup(autoStore, false);
    const autoCheck = screen.getByRole<HTMLInputElement>("checkbox", {
      name: "Nível automático",
    });
    expect(autoCheck.disabled).toBe(false);
    expect(autoCheck.checked).toBe(false);
    fireEvent.click(autoCheck);
    expect(loadAdaptiveSettings(autoStore).autoLevel["regex-practice"]).toBe(true);
    expect(screen.getByRole("radiogroup", { name: "Nível" }).className).toContain("off");
    fireEvent.click(
      within(screen.getByRole("radiogroup", { name: "Meta de acerto" })).getByRole("radio", {
        name: "90%",
      }),
    );
    expect(loadAdaptiveSettings(autoStore).targetAccuracy).toBe(0.9);

    startRound();
    for (let i = 0; i < REGEX_ROUND_LENGTH; i++) {
      fireEvent.click(screen.getByRole("button", { name: "Pular" }));
      fireEvent.click(screen.getByRole("button", { name: "Próximo" }));
    }
    expect(loadRegexSettings(autoStore).level).toBe(3);

    // Daily block opens Regex Prática at recommended level while preserving dialect.
    const dailyStore = memoryStore({
      [REGEX_KEY]: JSON.stringify({ version: 2, dialect: "ere", level: "all" }),
    });
    recordEvents(
      dailyStore,
      Array.from({ length: 22 }, (_, i) => ({
        at: now - (22 - i) * DAY_MS,
        drill: "regex.practice" as const,
        config: "L1",
        kc: "regex.extrair",
        ok: i % 3 === 0,
        timeMs: 3200,
        extra: { seed: 1, i, kind: "extrair", dialect: "ere", attempts: 1, skipped: i % 3 !== 0 },
      })),
      now,
    );
    render(<App clock={clock} store={dailyStore} newSeed={() => SEED} />);
    fireEvent.click(screen.getByRole("radio", { name: "Treino do dia" }));
    const dailyList = screen.getByTestId("daily-blocks");
    const regexBlock = within(dailyList)
      .getAllByRole("listitem")
      .find((li) => (li.textContent ?? "").includes("Extrair grupo 1"));
    expect(regexBlock).toBeDefined();
    fireEvent.click(within(regexBlock!).getByRole("button", { name: "Abrir treino" }));
    expect(screen.getByRole("heading", { level: 1, name: "Regex" })).toBeTruthy();
    const chosen = loadRegexSettings(dailyStore);
    expect(chosen.dialect).toBe("ere");
    expect(typeof chosen.level).toBe("number");
    expect(chosen.level).toBeGreaterThanOrEqual(1);
    expect(chosen.level).toBeLessThanOrEqual(5);
  });

  it("measures complete 5/5 rounds in seconds per level and dialect (including Todos), excludes incomplete rounds into perf-note, and discards v1", () => {
    const now = clock.wallTime();
    const store = memoryStore({
      [REGEX_RESULTS_KEY]: JSON.stringify([
        {
          version: 1,
          dialect: "python",
          seed: 99,
          correct: 5,
          skipped: 0,
          attempts: 5,
          timeMs: 10_000,
          finishedAt: now - 5 * DAY_MS,
        },
      ]),
    });
    saveRegexSettings(store, { version: 2, dialect: "python", level: 1 });
    appendRegexResult(store, {
      version: 2,
      dialect: "python",
      level: 1,
      seed: 1,
      correct: 3,
      skipped: 2,
      attempts: 5,
      timeMs: 12_000,
      finishedAt: now - 3 * DAY_MS,
    });
    appendRegexResult(store, {
      version: 2,
      dialect: "python",
      level: 1,
      seed: 2,
      correct: 5,
      skipped: 0,
      attempts: 5,
      timeMs: 40_000,
      finishedAt: now - 2 * DAY_MS,
    });
    appendRegexResult(store, {
      version: 2,
      dialect: "python",
      level: 1,
      seed: 3,
      correct: 5,
      skipped: 0,
      attempts: 5,
      timeMs: 22_000,
      finishedAt: now,
    });
    appendRegexResult(store, {
      version: 2,
      dialect: "ere",
      level: 1,
      seed: 4,
      correct: 5,
      skipped: 0,
      attempts: 5,
      timeMs: 15_000,
      finishedAt: now - DAY_MS,
    });
    appendRegexResult(store, {
      version: 2,
      dialect: "python",
      level: "all",
      seed: 5,
      correct: 5,
      skipped: 0,
      attempts: 5,
      timeMs: 55_000,
      finishedAt: now - DAY_MS,
    });

    const onProgress = vi.fn();
    setup(store, false, { onProgress });
    const summary = () => screen.getByTestId("regex-summary");
    expect(summary().textContent).toContain("Melhor22s");
    expect(summary().textContent).toContain("Média das últimas 1031s");
    expect(
      within(summary()).getByRole("img", { name: "Segundos nas últimas 30 rodadas" }),
    ).toBeTruthy();
    expect(within(summary()).getByTestId("perf-note").textContent).toContain("1 rodada incompleta");
    expect(summary().textContent).not.toContain("10s");
    expect(summary().textContent).not.toContain("15s");

    fireEvent.click(
      within(screen.getByRole("radiogroup", { name: "Nível" })).getByRole("radio", {
        name: "Todos",
      }),
    );
    expect(summary().textContent).toContain("Melhor55s");

    fireEvent.click(
      within(screen.getByRole("radiogroup", { name: "Dialeto" })).getByRole("radio", {
        name: "grep -E",
      }),
    );
    expect(summary().textContent).not.toContain("55s");

    fireEvent.click(
      within(screen.getByRole("radiogroup", { name: "Nível" })).getByRole("radio", {
        name: `1 · ${REGEX_LEVEL_NAMES[1]}`,
      }),
    );
    expect(summary().textContent).toContain("Melhor15s");

    fireEvent.click(within(summary()).getByRole("button", { name: "Ver Evolução →" }));
    expect(onProgress).toHaveBeenCalledWith("regex-practice");
  });

  it("supports keyboard shortcuts (Ctrl+Enter, Ctrl+Shift+Enter, Esc) during practice round", () => {
    setup(memoryStore(), true, {
      practiceFocus: { title: "Casar", dialect: "python", kinds: ["casar"] },
    });
    const box = regexInput();

    // Empty Enter does nothing.
    fireEvent.keyDown(box, { key: "Enter" });
    expect(screen.getByTestId("regex-progress").textContent).toBe("1 / 5");

    // Zero-width match `^` highlights cleanly without crashing.
    fireEvent.change(box, { target: { value: "^" } });
    flushFrame();
    expect(screen.getAllByTestId("regex-match-span").length).toBeGreaterThan(0);

    // Ctrl+Enter skips (reveals canonical + clears stale error), second Ctrl+Enter advances.
    fireEvent.change(box, { target: { value: "(unclosed" } });
    flushFrame();
    expect(screen.getByTestId("regex-error")).toBeTruthy();
    fireEvent.keyDown(box, { key: "Enter", ctrlKey: true });
    expect(screen.getByTestId("regex-canonical")).toBeTruthy();
    expect(screen.queryByTestId("regex-error")).toBeNull();
    fireEvent.submit(box.closest("form")!);
    expect(screen.getByTestId("regex-progress").textContent).toBe("2 / 5");

    // Ctrl+Enter twice via keyboard advances directly.
    const box2 = regexInput();
    fireEvent.keyDown(box2, { key: "Enter", ctrlKey: true });
    fireEvent.keyDown(box2, { key: "Enter", ctrlKey: true });
    expect(screen.getByTestId("regex-progress").textContent).toBe("3 / 5");

    // Ctrl+Shift+Enter restarts to item 1 / 5.
    fireEvent.keyDown(regexInput(), { key: "Enter", ctrlKey: true, shiftKey: true });
    expect(screen.getByTestId("regex-progress").textContent).toBe("1 / 5");

    // Escape exits active round back to config page.
    fireEvent.change(regexInput(), { target: { value: "a" } });
    fireEvent.keyDown(regexInput(), { key: "Escape" });
    expect(screen.getByRole("region", { name: "Configuração" })).toBeTruthy();
  });

  it("handles ler wrong attempts, skip reveal, trocar replacement errors and results Enter/Escape/Configurar", () => {
    const lerView = setup(memoryStore(), true, {
      practiceFocus: { title: "Ler", dialect: "ere", kinds: ["ler"] },
    });

    // Wrong ler submission shows feedback.
    fireEvent.click(screen.getByRole("button", { name: "Conferir" }));
    expect(screen.getByTestId("regex-feedback")).toBeTruthy();

    // Skip all 5 ler items to verify revealed match marks and results keyboard shortcuts.
    for (let i = 0; i < REGEX_ROUND_LENGTH; i++) {
      fireEvent.click(screen.getByRole("button", { name: "Pular" }));
      expect(screen.getByTestId("regex-canonical")).toBeTruthy();
      fireEvent.click(screen.getByRole("button", { name: "Próximo" }));
    }
    expect(screen.getByTestId("result")).toBeTruthy();

    // Enter on results starts a new round on page 2.
    fireEvent.keyDown(window, { key: "Enter" });
    expect(screen.getByTestId("regex-progress").textContent).toBe("1 / 5");

    // Finish again, click Jogar de novo, then finish once more and press Escape on results -> page 1.
    for (let i = 0; i < REGEX_ROUND_LENGTH; i++) {
      fireEvent.click(screen.getByRole("button", { name: "Pular" }));
      fireEvent.click(screen.getByRole("button", { name: "Próximo" }));
    }
    fireEvent.click(screen.getByRole("button", { name: "Jogar de novo" }));
    expect(screen.getByTestId("regex-progress").textContent).toBe("1 / 5");

    for (let i = 0; i < REGEX_ROUND_LENGTH; i++) {
      fireEvent.click(screen.getByRole("button", { name: "Pular" }));
      fireEvent.click(screen.getByRole("button", { name: "Próximo" }));
    }
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.getByRole("region", { name: "Configuração" })).toBeTruthy();

    startRound();
    for (let i = 0; i < REGEX_ROUND_LENGTH; i++) {
      fireEvent.click(screen.getByRole("button", { name: "Pular" }));
      fireEvent.click(screen.getByRole("button", { name: "Próximo" }));
    }
    fireEvent.click(screen.getByRole("button", { name: "Configurar" }));
    expect(screen.getByRole("region", { name: "Configuração" })).toBeTruthy();
    lerView.unmount();

    // Trigger replacement error in sed -E (\g<1>).
    setup(memoryStore(), true, {
      practiceFocus: { title: "Trocar", dialect: "ere", kinds: ["trocar"] },
    });
    expect(screen.getByTestId("regex-mode-badge").textContent).toBe("sed -E");
    fireEvent.change(regexInput(), { target: { value: "([0-9]+)" } });
    const repl = screen.getByRole<HTMLInputElement>("textbox", { name: "Substituição" });
    fireEvent.change(repl, { target: { value: "\\g<1>" } });
    flushFrame();
    expect(screen.getByTestId("regex-error").textContent).toMatch(/sed -E/);
  });

  it("jumps from Prática reference panel to the matching Aprender lesson inside App", () => {
    const store = memoryStore();
    render(<App clock={clock} store={store} newSeed={() => 9} />);

    fireEvent.click(screen.getByRole("radio", { name: "Prática" }));
    expect(screen.getByRole("heading", { level: 1, name: "Regex" })).toBeTruthy();

    startRound();
    // T76 AC-1: the reference leaves the round; Escape brings it back.
    expect(screen.queryByRole("group", { name: "Referência rápida" })).toBeNull();
    fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" });

    // Open Referência rápida and click a .cmd button -> opens Aprender directly on that lesson.
    const ref = screen.getByRole<HTMLDetailsElement>("group", { name: "Referência rápida" });
    expect(ref.open).toBe(false);
    fireEvent.click(ref.querySelector("summary")!);
    expect(within(ref).queryByRole("button", { name: "aprender" })).toBeNull();
    const refBtn = ref.querySelector<HTMLButtonElement>("button.cmd");
    expect(refBtn).not.toBeNull();
    fireEvent.click(refBtn!);
    expect(screen.getByRole<HTMLInputElement>("radio", { name: "Aprender (Regex)" }).checked).toBe(
      true,
    );
    expect(screen.getByTestId("learn-explanation")).toBeTruthy();
  });

  it("ler mode lines use CheckLine without card elevation", () => {
    setup(memoryStore(), true, {
      practiceFocus: { title: "Ler", dialect: "ere", kinds: ["ler"] },
    });

    const lines = screen.getAllByTestId("regex-line");
    expect(lines.length).toBeGreaterThan(0);
    for (const line of lines) {
      const box = within(line).getByRole<HTMLInputElement>("checkbox");
      const label = box.closest("label");
      expect(label).not.toBeNull();
      expect(label?.classList.contains("check-line")).toBe(true);
      expect(label?.classList.contains("regex-ler-label")).toBe(true);
      expect(label?.classList.contains("choice-card")).toBe(false);
      expect(label?.classList.contains("switch")).toBe(false);
    }

    const firstLine = lines[0]!;
    const firstBox = within(firstLine).getByRole<HTMLInputElement>("checkbox");
    const firstCode = firstLine.querySelector("code")!;
    expect(firstBox.checked).toBe(false);
    fireEvent.click(firstCode);
    expect(firstBox.checked).toBe(true);
    fireEvent.click(firstCode);
    expect(firstBox.checked).toBe(false);
  });
});
