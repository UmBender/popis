// @vitest-environment jsdom
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { manualClock, type ManualClock } from "../core/clock";
import {
  DEFAULT_ADAPTIVE_SETTINGS,
  loadAdaptiveSettings,
  saveAdaptiveSettings,
} from "../storage/adaptive";
import { memoryStore, type KeyValueStore } from "../storage/history";
import {
  appendVimResult,
  loadVimResults,
  loadVimSettings,
  VIM_SETTINGS_KEY,
  type VimResult,
} from "../storage/vim";
import { generateTarget } from "../vim/drills/target";
import { parseKeys } from "../vim/keys";
import { VimScreen } from "./VimScreen";

// AC-8: the Vim screen. Keys arrive through an invisible textarea.

const SEED = 21;

let clock: ManualClock;

beforeEach(() => {
  vi.useFakeTimers();
  clock = manualClock();
});

afterEach(() => {
  vi.useRealTimers();
});

function setup(store: KeyValueStore = memoryStore(), seeds: readonly number[] = [SEED]) {
  let next = 0;
  const onBack = vi.fn();
  const onLearn = vi.fn();
  const onRunning = vi.fn();
  const onProgress = vi.fn();
  const newSeed = () => seeds[Math.min(next++, seeds.length - 1)] ?? SEED;
  render(
    <VimScreen
      clock={clock}
      store={store}
      newSeed={newSeed}
      onBack={onBack}
      onLearn={onLearn}
      onRunning={onRunning}
      onProgress={onProgress}
    />,
  );
  return { store, onBack, onLearn, onRunning, onProgress };
}

function startRound() {
  fireEvent.click(screen.getByRole("button", { name: "Começar" }));
}

function storeAt(level: number, durationS = 60): KeyValueStore {
  return memoryStore({ [VIM_SETTINGS_KEY]: JSON.stringify({ level, durationS }) });
}

const box = () => screen.getByRole<HTMLTextAreaElement>("textbox", { name: "Teclas do Vim" });
const target = () => screen.getByTestId("vim-target");
const cursor = () => screen.getByTestId("vim-cursor");
const pos = (el: HTMLElement) => [Number(el.dataset["line"]), Number(el.dataset["col"])];

const EVENT_KEYS: Record<string, string> = {
  "<CR>": "Enter",
  "<Esc>": "Escape",
  "<BS>": "Backspace",
};

function press(keys: string) {
  for (const key of parseKeys(keys)) {
    fireEvent.keyDown(box(), { key: EVENT_KEYS[key] ?? key });
  }
}

function advance(ms: number) {
  act(() => {
    clock.advance(ms);
    vi.advanceTimersByTime(ms);
  });
}

function result(over: Partial<VimResult> = {}): VimResult {
  return {
    version: 1,
    level: 1,
    durationS: 60,
    seed: 1,
    reached: 12,
    skipped: 0,
    efficiency: 0.9,
    finishedAt: 0,
    ...over,
  };
}

describe("VimScreen", () => {
  it("renders page 1 config with GroupTabs, controls, collapsed reference between Config and Desempenho, and opens page 2 on Começar", () => {
    const { onRunning, onProgress } = setup(storeAt(2));
    const form = document.querySelector("form.screen.config.vim");
    expect(form).not.toBeNull();
    expect(screen.getByRole("heading", { level: 1, name: "Vim" })).toBeTruthy();
    const nav = screen.getByRole("navigation", { name: "Vim" });
    expect(
      within(nav)
        .getAllByRole("button")
        .map((b) => b.textContent),
    ).toEqual(["Aprender", "Movimento", "Edição"]);
    expect(
      within(nav).getByRole("button", { name: "Movimento" }).getAttribute("aria-pressed"),
    ).toBe("true");

    // Zero <select> and every checkbox inside .switch or .choice-card.
    expect(document.querySelectorAll("select")).toHaveLength(0);
    for (const cb of document.querySelectorAll<HTMLInputElement>('input[type="checkbox"]')) {
      expect(cb.closest(".switch, .choice-card")).not.toBeNull();
    }

    // Order in DOM: Configuração -> Comandos deste nível -> Desempenho.
    const panels = Array.from(document.querySelectorAll<HTMLElement>("[data-panel]")).map(
      (el) => el.dataset["panel"],
    );
    expect(panels).toEqual(["title", "options", "reference", "history"]);
    expect(screen.queryByTestId("vim-code")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Ver Evolução →" }));
    expect(onProgress).toHaveBeenCalledWith("vim-motion");

    startRound();
    expect(onRunning).toHaveBeenLastCalledWith(true);
    expect(screen.queryByRole("navigation", { name: "Vim" })).toBeNull();
    expect(screen.queryByRole("region", { name: "Configuração" })).toBeNull();
    expect(screen.queryByRole("group", { name: "Comandos deste nível" })).toBeNull();
    expect(screen.queryByRole("region", { name: "Desempenho" })).toBeNull();

    const expected = generateTarget(SEED, 0, 2);
    expect(document.activeElement).toBe(box());
    expect(document.body.textContent).toContain(
      "O tempo começa na primeira tecla · :q volta à configuração",
    );
    expect(pos(cursor())).toEqual([expected.start.line, expected.start.col]);
    expect(pos(target())).toEqual([expected.target.line, expected.target.col]);
    expect(target().dataset["solution"]).toBe(expected.solution);
    expect(target().dataset["minimum"]).toBe(String(expected.minimum));
    expect(screen.getByTestId("vim-code").textContent).toBe(expected.lines.join("\n"));
  });

  it("shows the mode and the pending keys in the status line", () => {
    setup(storeAt(5));
    startRound();
    expect(screen.getByTestId("vim-status").textContent).toContain("NORMAL");
    press("2");
    expect(screen.getByTestId("vim-status").textContent).toContain("2");
    press("f");
    expect(screen.getByTestId("vim-status").textContent).toContain("2f");
    press("<Esc>");
    expect(screen.getByTestId("vim-status").textContent).not.toContain("2f");
  });

  it("shows a blocked key without moving the cursor", () => {
    setup(storeAt(1));
    startRound();
    const before = pos(cursor());
    press("w");
    expect(screen.getByTestId("vim-blocked").textContent).toBe("bloqueado neste nível: w");
    expect(pos(cursor())).toEqual(before);
    press("l");
    expect(screen.queryByTestId("vim-blocked")).toBeNull();
  });

  it("typing the solution reaches the target and shows the next one at once", () => {
    setup(storeAt(4));
    startRound();
    const first = generateTarget(SEED, 0, 4);
    press(first.solution);
    const second = generateTarget(SEED, 1, 4);
    expect(target().dataset["solution"]).toBe(second.solution);
    expect(pos(cursor())).toEqual([second.start.line, second.start.col]);
    const count = parseKeys(first.solution).length;
    expect(screen.getByTestId("vim-last").textContent).toBe(
      `você: ${String(count)} teclas · ótimo: ${String(first.minimum)} (${first.solution})`,
    );
  });

  it("the clock starts on the first key", () => {
    setup(storeAt(1));
    startRound();
    expect(screen.getByTestId("vim-time").textContent).toBe("60 s");
    advance(5000);
    expect(screen.getByTestId("vim-time").textContent).toBe("60 s");
    press("<Esc>");
    advance(5000);
    expect(screen.getByTestId("vim-time").textContent).toBe("55 s");
  });

  it("Ctrl+Enter skips the target", () => {
    setup(storeAt(2));
    startRound();
    press("<Esc>");
    fireEvent.keyDown(box(), { key: "Enter", ctrlKey: true });
    expect(target().dataset["solution"]).toBe(generateTarget(SEED, 1, 2).solution);
    expect(screen.getByTestId("vim-code").dataset["targetIndex"]).toBe("1");
  });

  it("Meta+Enter skips the target too", () => {
    setup(storeAt(2));
    startRound();
    fireEvent.keyDown(box(), { key: "Enter", metaKey: true });
    expect(screen.getByTestId("vim-code").dataset["targetIndex"]).toBe("1");
  });

  it("Ctrl+V, Ctrl+A and Ctrl+R do not reach the browser", () => {
    setup(storeAt(1));
    startRound();
    for (const key of ["v", "a", "r"]) {
      expect(fireEvent.keyDown(box(), { key, ctrlKey: true })).toBe(false);
    }
  });

  it("a dead key typed through composition acts as the key itself", () => {
    setup(storeAt(3));
    startRound();
    // The dead key itself is not prevented: the browser must compose it.
    expect(fireEvent.keyDown(box(), { key: "Dead" })).toBe(true);
    fireEvent.compositionEnd(box(), { target: { value: "$" } });
    const line = pos(cursor())[0] ?? 0;
    const lines = (screen.getByTestId("vim-code").textContent ?? "").split("\n");
    expect(pos(cursor())[1]).toBe((lines[line] ?? "").length - 1);
    expect(box().value).toBe("");
  });

  it("text typed without a key event is read as keys", () => {
    setup(storeAt(3));
    startRound();
    const start = pos(cursor());
    fireEvent.change(box(), { target: { value: "$" } });
    expect(pos(cursor())[1]).not.toBe(start[1] ?? -1);
    expect(box().value).toBe("");
  });

  it("lists the commands of the level in collapsed Reference with clickable .cmd buttons", () => {
    const { onLearn } = setup(storeAt(4));
    const panel = screen.getByRole<HTMLDetailsElement>("group", { name: "Comandos deste nível" });
    expect(panel.open).toBe(false);
    fireEvent.click(panel.querySelector("summary")!);
    const text = panel.textContent ?? "";
    for (const keys of ["h", "w", "$", "f{c}", "t{c}", ";"]) expect(text).toContain(keys);
    expect(text).toContain("vírgula");
    expect(text).not.toContain("{n}G");
    expect(within(panel).queryByRole("button", { name: "aprender" })).toBeNull();

    const firstCmd = panel.querySelector<HTMLButtonElement>("button.cmd");
    expect(firstCmd).not.toBeNull();
    fireEvent.click(firstCmd!);
    expect(onLearn).toHaveBeenCalledTimes(1);
  });

  it("changing level via VimLevelPicker, duration via Segmented, and auto-level Switch saves choices", () => {
    const { store } = setup(storeAt(1));
    const levelGroup = screen.getByRole("radiogroup", { name: "Nível" });
    const level4 = within(levelGroup).getByRole("radio", { name: "4 · Caractere" });
    fireEvent.mouseEnter(level4.closest("label") ?? level4);
    expect(screen.getByTestId("vim-level-tip").getAttribute("role")).toBe("tooltip");
    expect(screen.getByTestId("vim-level-tip").textContent).toContain("f{c}");
    fireEvent.mouseLeave(level4.closest("label") ?? level4);
    expect(screen.queryByTestId("vim-level-tip")).toBeNull();

    fireEvent.focus(level4);
    expect(screen.getByTestId("vim-level-tip")).toBeTruthy();
    fireEvent.blur(level4);

    fireEvent.click(level4);
    expect(loadVimSettings(store)).toEqual({ level: 4, durationS: 60 });

    fireEvent.click(
      within(screen.getByRole("radiogroup", { name: "Duração" })).getByRole("radio", {
        name: "30 s",
      }),
    );
    expect(loadVimSettings(store)).toEqual({ level: 4, durationS: 30 });

    const autoSwitch = screen.getByRole<HTMLInputElement>("checkbox", { name: "Nível automático" });
    fireEvent.click(autoSwitch);
    expect(autoSwitch.checked).toBe(true);
    expect(document.body.textContent).toContain("· agora no nível 4");
    expect(screen.getByRole("radiogroup", { name: "Nível" }).className).toContain("off");
    expect(screen.getByRole("radiogroup", { name: "Meta de acerto" })).toBeTruthy();
    fireEvent.click(autoSwitch);

    startRound();
    expect(target().dataset["solution"]).toBe(generateTarget(SEED, 0, 4).solution);
    expect(screen.getByTestId("vim-time").textContent).toBe("30 s");
  });

  it("the round ends when the time is up and shows the results", () => {
    const { store } = setup(storeAt(1, 30));
    startRound();
    press(generateTarget(SEED, 0, 1).solution);
    press(generateTarget(SEED, 1, 1).solution);
    fireEvent.keyDown(box(), { key: "Enter", ctrlKey: true });
    advance(31_000);
    expect(screen.getByTestId("vim-reached").textContent).toBe("2");
    expect(screen.getByTestId("vim-skipped").textContent).toBe("1");
    expect(screen.getByTestId("vim-efficiency").textContent).toBe("100%");
    expect(screen.getByTestId("vim-seed").textContent).toBe(String(SEED));
    expect(screen.getByTestId("vim-config").textContent).toContain("nível 1");
    expect(screen.getByTestId("vim-worst").querySelectorAll("li").length).toBe(2);
    expect(screen.getByTestId("vim-worst").textContent).toContain("ótimo");
    const saved = loadVimResults(store);
    expect(saved).toHaveLength(1);
    expect(saved[0]).toMatchObject({ level: 1, durationS: 30, seed: SEED, reached: 2, skipped: 1 });
  });

  it("keys after the end of the round do nothing", () => {
    setup(storeAt(1, 30));
    startRound();
    press("<Esc>");
    advance(31_000);
    press("jjj");
    expect(screen.queryByTestId("vim-cursor")).toBeNull();
    expect(screen.getByTestId("vim-reached").textContent).toBe("0");
  });

  it("Jogar de novo keeps on page 2 with a new seed, while Configurar and Esc return to page 1", () => {
    setup(storeAt(1, 30), [SEED, SEED + 1]);
    startRound();
    press("<Esc>");
    advance(31_000);
    fireEvent.click(screen.getByRole("button", { name: "Jogar de novo" }));
    expect(target().dataset["solution"]).toBe(generateTarget(SEED + 1, 0, 1).solution);
    expect(screen.getByTestId("vim-time").textContent).toBe("30 s");
    expect(document.activeElement).toBe(box());

    press("<Esc>");
    advance(31_000);
    fireEvent.click(screen.getByRole("button", { name: "Configurar" }));
    expect(screen.getByRole("region", { name: "Configuração" })).toBeTruthy();

    startRound();
    press("<Esc>");
    advance(31_000);
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.getByRole("region", { name: "Configuração" })).toBeTruthy();
  });

  it("the summary shows the best count and the last 10 for this level and duration", () => {
    const store = storeAt(1);
    appendVimResult(store, result({ reached: 20 }));
    appendVimResult(store, result({ reached: 10 }));
    appendVimResult(store, result({ reached: 99, level: 2 }));
    setup(store);
    const summary = screen.getByTestId("vim-summary").textContent ?? "";
    expect(summary).toContain("Melhor");
    expect(summary).toContain("20");
    expect(summary).toContain("alvos");
    expect(summary).toContain("Média das últimas 10");
    expect(summary).toContain("15");
  });

  it("the summary says so when there are no results", () => {
    setup(storeAt(1));
    expect(screen.getByTestId("vim-summary").textContent).toBe(
      "Nenhuma rodada nesta configuração. Enter começa a primeira.",
    );
  });

  it("clicking the code puts the focus back on the key box", () => {
    setup(storeAt(1));
    startRound();
    box().blur();
    expect(document.activeElement).not.toBe(box());
    fireEvent.click(screen.getByTestId("vim-code"));
    expect(document.activeElement).toBe(box());
  });

  it("keys pressed during a composition are left to the browser", () => {
    setup(storeAt(3));
    startRound();
    const before = pos(cursor());
    expect(fireEvent.keyDown(box(), { key: "$", isComposing: true })).toBe(true);
    expect(pos(cursor())).toEqual(before);
  });

  it("text of an input event during a composition waits for its end", () => {
    setup(storeAt(3));
    startRound();
    const before = pos(cursor());
    fireEvent.input(box(), { target: { value: "$" }, isComposing: true });
    expect(pos(cursor())).toEqual(before);
    expect(box().value).toBe("$");
  });

  it("the line after a skipped target says it was skipped", () => {
    setup(storeAt(2));
    startRound();
    press("<Esc>");
    fireEvent.keyDown(box(), { key: "Enter", ctrlKey: true });
    const first = generateTarget(SEED, 0, 2);
    expect(screen.getByTestId("vim-last").textContent).toBe(
      `pulado · ótimo: ${String(first.minimum)} (${first.solution})`,
    );
  });

  it("the results screen shows the worst targets with their best solution", () => {
    setup(storeAt(1, 30));
    startRound();
    const first = generateTarget(SEED, 0, 1);
    press("<Esc><Esc>");
    press(first.solution);
    advance(31_000);
    const worst = within(screen.getByTestId("vim-worst"));
    const items = worst.getAllByRole("listitem");
    expect(items).toHaveLength(1);
    expect(items[0]?.textContent).toContain(`ótimo: ${String(first.minimum)} (${first.solution})`);
    const keys = parseKeys(first.solution).length + 2;
    expect(screen.getByTestId("vim-efficiency").textContent).toBe(
      `${String(Math.round((first.minimum / keys) * 100))}%`,
    );
  });

  it("switches Vim tabs internally when onSelectTab is omitted and restarts on Enter from Result", () => {
    setup(storeAt(1, 30));
    startRound();
    press("l");
    advance(31_000);
    expect(screen.getByTestId("result")).toBeTruthy();

    fireEvent.keyDown(window, { key: "Enter" });
    expect(screen.queryByTestId("result")).toBeNull();
    expect(screen.getByTestId("vim-time").textContent).toBe("30 s");

    press(":q<CR>");
    const nav = screen.getByRole("navigation", { name: "Vim" });
    fireEvent.click(within(nav).getByRole("button", { name: "Edição" }));
    expect(screen.getByRole("radiogroup", { name: "Nível" }).textContent).toContain("Todos");
  });

  it("Todos in motion is selectable, isolates summary, and disables auto-level without changing level via Elo (T94 AC-1, AC-6, AC-7)", () => {
    const store = memoryStore();
    saveAdaptiveSettings(store, {
      ...DEFAULT_ADAPTIVE_SETTINGS,
      autoLevel: { ...DEFAULT_ADAPTIVE_SETTINGS.autoLevel, "vim-motion": true },
    });
    appendVimResult(store, result({ level: 1, durationS: 30, reached: 99, seed: 1 }));
    appendVimResult(store, result({ level: "all", durationS: 30, reached: 14, seed: 2 }));
    appendVimResult(store, result({ level: "all", durationS: 30, reached: 18, seed: 3 }));

    setup(store);

    const levelGroup = screen.getByRole("radiogroup", { name: "Nível" });
    const allRadio = within(levelGroup).getByRole<HTMLInputElement>("radio", { name: "Todos" });
    fireEvent.click(allRadio);
    expect(loadVimSettings(store).level).toBe("all");

    const autoSwitch = screen.getByRole<HTMLInputElement>("checkbox", { name: "Nível automático" });
    expect(autoSwitch.checked).toBe(false);
    expect(autoSwitch.disabled).toBe(true);

    // Summary is isolated for Todos (default 60s has no results yet; switch to 30s to see Todos summary).
    expect(screen.getByTestId("vim-summary").textContent).toBe(
      "Nenhuma rodada nesta configuração. Enter começa a primeira.",
    );
    fireEvent.click(
      within(screen.getByRole("radiogroup", { name: "Duração" })).getByRole("radio", {
        name: "30 s",
      }),
    );
    const summary = screen.getByTestId("vim-summary").textContent ?? "";
    expect(summary).toContain("18");
    expect(summary).toContain("16");
    expect(summary).not.toContain("99");

    // Playing a round in Todos keeps level="all" even though autoLevel["vim-motion"] is stored true.
    startRound();
    expect(target().dataset["solution"]).toBe(generateTarget(SEED, 0, "all").solution);
    press(generateTarget(SEED, 0, "all").solution);
    advance(31_000);
    expect(loadVimSettings(store).level).toBe("all");
    expect(loadAdaptiveSettings(store).autoLevel["vim-motion"]).toBe(true);
    expect(loadVimResults(store).at(-1)?.level).toBe("all");
  });
});
