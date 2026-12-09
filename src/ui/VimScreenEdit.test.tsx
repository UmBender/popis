// @vitest-environment jsdom
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { manualClock, type ManualClock } from "../core/clock";
import { DAY_MS } from "../stats/summary";
import { DEFAULT_ADAPTIVE_SETTINGS, loadAdaptiveSettings } from "../storage/adaptive";
import { recordEvents } from "../storage/events";
import { memoryStore, type KeyValueStore } from "../storage/history";
import {
  appendVimEditResult,
  loadVimEditResults,
  loadVimEditSettings,
  VIM_EDIT_SETTINGS_KEY,
} from "../storage/vim";
import { curriculumLessonById, type CurriculumLesson } from "../vim/curriculum";
import { EDIT_KIND_LABELS, generateEditForLevel } from "../vim/drills/edit";
import {
  EDIT_LEVEL_DETAILS,
  EDIT_LEVEL_NAMES,
  EDIT_LEVELS,
  type EditSelection,
} from "../vim/edit-levels";
import { parseKeys } from "../vim/keys";
import { App } from "./App";
import { VimScreen } from "./VimScreen";

// AC-8: the edit drill on the Vim screen. Keys arrive through the same
// invisible textarea as in the motion drill.

const SEED = 21;

let clock: ManualClock;

beforeEach(() => {
  vi.useFakeTimers();
  clock = manualClock();
});

afterEach(() => {
  vi.useRealTimers();
});

function storeWith(
  level: EditSelection = 1,
  durationS = 60,
  preview?: "off" | "always" | "stuck" | "auto",
): KeyValueStore {
  return memoryStore({
    [VIM_EDIT_SETTINGS_KEY]: JSON.stringify({
      drill: "edit",
      durationS,
      level,
      ...(preview !== undefined ? { preview } : {}),
    }),
  });
}

function setup(store: KeyValueStore = storeWith(), seed = SEED, start = false) {
  const onLearn = vi.fn();
  const onProgress = vi.fn();
  const onRunning = vi.fn();
  render(
    <VimScreen
      clock={clock}
      store={store}
      newSeed={() => seed}
      onBack={vi.fn()}
      onLearn={onLearn}
      onProgress={onProgress}
      onRunning={onRunning}
    />,
  );
  if (start) startRound();
  return { store, onLearn, onProgress, onRunning };
}

function startRound() {
  fireEvent.click(screen.getByRole("button", { name: "Começar" }));
}

/** The whole app, with a Vim item chosen in the tree (T18). */
function openFromTree(store: KeyValueStore, item: string) {
  render(<App clock={clock} store={store} newSeed={() => SEED} />);
  fireEvent.click(screen.getByRole("radio", { name: item }));
  return store;
}

const box = () => screen.getByRole<HTMLTextAreaElement>("textbox", { name: "Teclas do Vim" });
const code = () => screen.getByTestId("vim-code");
const after = () => screen.getByTestId("vim-after");
const status = () => screen.getByTestId("vim-status");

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

describe("VimScreen edit drill", () => {
  it("the Edição item switches to the edit drill and is saved", () => {
    // T18: the drill is a tree item, not a Treino choice.
    const store = memoryStore();
    openFromTree(store, "Movimento");
    expect(screen.getByRole("radio", { name: "1 · Setas" })).toBeTruthy();
    fireEvent.click(screen.getByRole("radio", { name: "Edição" }));
    expect(screen.getByRole("radio", { name: "1 · Operadores" })).toBeTruthy();
    expect(screen.getByRole("radio", { name: "Todos" })).toBeTruthy();
    expect(loadVimEditSettings(store).drill).toBe("edit");
    startRound();
    expect(after()).toBeTruthy();
  });

  it("renders page 1 config with GroupTabs, collapsed Comandos between Config and Desempenho, and two-page round flow", () => {
    const { onProgress, onRunning } = setup();
    expect(document.querySelector("form.screen.config.vim.vim-edit")).not.toBeNull();
    expect(screen.getByRole("heading", { level: 1, name: "Vim" })).toBeTruthy();
    expect(
      within(screen.getByRole("navigation", { name: "Vim" }))
        .getByRole("button", { name: "Edição" })
        .getAttribute("aria-pressed"),
    ).toBe("true");
    expect(document.querySelectorAll("select")).toHaveLength(0);
    for (const cb of document.querySelectorAll<HTMLInputElement>('input[type="checkbox"]')) {
      expect(cb.closest(".switch, .choice-card")).not.toBeNull();
    }

    const panels = Array.from(document.querySelectorAll<HTMLElement>("[data-panel]")).map(
      (el) => el.dataset["panel"],
    );
    expect(panels).toEqual(["title", "options", "reference", "history"]);
    expect(screen.queryByTestId("vim-after")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Ver Evolução →" }));
    expect(onProgress).toHaveBeenCalledWith("vim-edit");

    fireEvent.keyDown(document.body, { key: "Enter" });
    expect(onRunning).toHaveBeenLastCalledWith(true);
    expect(screen.queryByRole("navigation", { name: "Vim" })).toBeNull();
    expect(screen.queryByRole("region", { name: "Configuração" })).toBeNull();
    expect(screen.queryByRole("group", { name: "Comandos" })).toBeNull();
    expect(screen.queryByRole("region", { name: "Desempenho" })).toBeNull();
    expect(document.body.textContent).toContain(
      "O tempo começa na primeira tecla · :q volta à configuração",
    );

    const edit = generateEditForLevel(SEED, 0, 1);
    expect(code().textContent).toBe(edit.lines.join("\n"));
    expect(after().textContent).toBe(edit.after.join("\n"));
    expect(after().dataset["reference"]).toBe(edit.reference);
    const cursor = screen.getByTestId("vim-cursor");
    expect([Number(cursor.dataset["line"]), Number(cursor.dataset["col"])]).toEqual([
      edit.start.line,
      edit.start.col,
    ]);
    expect(document.activeElement).toBe(box());

    press(":q<CR>");
    expect(screen.getByRole("region", { name: "Configuração" })).toBeTruthy();
  });

  it("highlights the difference in the before and in the after", () => {
    let seed = SEED;
    while (generateEditForLevel(seed, 0, 1).kind !== "change-word") seed++;
    setup(storeWith(1), seed, true);
    expect(code().querySelectorAll(".vim-diff-del").length).toBeGreaterThan(0);
    expect(after().querySelectorAll(".vim-diff-add").length).toBeGreaterThan(0);
  });

  it("the status line shows the mode and the pending keys", () => {
    setup(storeWith(), SEED, true);
    expect(status().textContent).toContain("NORMAL");
    press("d2");
    expect(screen.getByTestId("vim-status").textContent).toContain("d2");
    press("<Esc>i");
    expect(screen.getByTestId("vim-status").textContent).toContain("INSERT");
    press("<Esc>");
    expect(status().textContent).toContain("NORMAL");
  });

  it("typing the reference shows the next edit and the comparison", () => {
    setup(storeWith(1), SEED, true);
    const first = generateEditForLevel(SEED, 0, 1);
    expect(code().dataset["editIndex"]).toBe("0");
    press(first.reference);
    expect(code().dataset["editIndex"]).toBe("1");
    expect(screen.getByTestId("vim-last").textContent).toBe(
      `você: ${String(first.referenceKeys)} · referência: ${String(first.referenceKeys)} (${first.reference})`,
    );
  });

  it("Ctrl+Enter skips the edit", () => {
    setup(storeWith(1), SEED, true);
    fireEvent.keyDown(box(), { key: "Enter", ctrlKey: true });
    expect(code().dataset["editIndex"]).toBe("1");
    expect(screen.getByTestId("vim-last").textContent).toContain("pulado");
  });

  it("Meta+Enter skips the edit too", () => {
    setup(storeWith(1), SEED, true);
    fireEvent.keyDown(box(), { key: "Enter", metaKey: true });
    expect(code().dataset["editIndex"]).toBe("1");
  });

  it("shows the 7 named levels and Todos instead of the kind checkboxes", () => {
    setup();
    expect(screen.queryByTestId("vim-kinds-details")).toBeNull();
    expect(screen.queryByRole("checkbox", { name: EDIT_KIND_LABELS["delete-line"] })).toBeNull();

    const group = screen.getByRole("radiogroup", { name: "Nível" });
    for (const level of EDIT_LEVELS) {
      const radio = within(group).getByRole<HTMLInputElement>("radio", {
        name: new RegExp(`${String(level)}.*${EDIT_LEVEL_NAMES[level]}`),
      });
      expect(radio.checked).toBe(level === 1);
    }
    const allRadio = within(group).getByRole<HTMLInputElement>("radio", { name: "Todos" });
    expect(allRadio.checked).toBe(false);
  });

  it("hovering or focusing a level shows what it adds", () => {
    setup();
    const group = screen.getByRole("radiogroup", { name: "Nível" });
    const level2 = within(group).getByRole("radio", {
      name: new RegExp(`2.*${EDIT_LEVEL_NAMES[2]}`),
    });
    const level5 = within(group).getByRole("radio", {
      name: new RegExp(`5.*${EDIT_LEVEL_NAMES[5]}`),
    });

    fireEvent.mouseEnter(level2.closest("label") ?? level2);
    expect(screen.getByTestId("vim-level-tip").textContent).toContain(EDIT_LEVEL_DETAILS[2]);
    fireEvent.mouseLeave(level2.closest("label") ?? level2);
    expect(screen.queryByTestId("vim-level-tip")).toBeNull();

    fireEvent.focus(level5);
    expect(screen.getByTestId("vim-level-tip").textContent).toContain(EDIT_LEVEL_DETAILS[5]);
    fireEvent.blur(level5);
    expect(screen.queryByTestId("vim-level-tip")).toBeNull();

    const allRadio = within(group).getByRole("radio", { name: "Todos" });
    fireEvent.mouseEnter(allRadio.closest("label") ?? allRadio);
    expect(screen.getByTestId("vim-level-tip").textContent).toContain("36");
    fireEvent.mouseLeave(allRadio.closest("label") ?? allRadio);
    expect(screen.queryByTestId("vim-level-tip")).toBeNull();
  });

  it("any level from 1 to 7 and Todos can be selected without completing any lesson", () => {
    const { store } = setup(
      memoryStore({ [VIM_EDIT_SETTINGS_KEY]: JSON.stringify({ drill: "edit" }) }),
    );
    const group = screen.getByRole("radiogroup", { name: "Nível" });
    for (const level of EDIT_LEVELS) {
      const radio = within(group).getByRole<HTMLInputElement>("radio", {
        name: new RegExp(`${String(level)}.*${EDIT_LEVEL_NAMES[level]}`),
      });
      expect(radio.disabled).toBe(false);
    }

    const level7 = within(group).getByRole("radio", {
      name: new RegExp(`7.*${EDIT_LEVEL_NAMES[7]}`),
    });
    fireEvent.click(level7);
    expect(loadVimEditSettings(store).level).toBe(7);

    startRound();
    expect(after().dataset["reference"]).toBe(generateEditForLevel(SEED, 0, 7).reference);
    press(":q<CR>");

    const allRadio = within(screen.getByRole("radiogroup", { name: "Nível" })).getByRole("radio", {
      name: "Todos",
    });
    expect((allRadio as HTMLInputElement).disabled).toBe(false);
    fireEvent.click(allRadio);
    expect(loadVimEditSettings(store).level).toBe("all");
    startRound();
    expect(after().dataset["reference"]).toBe(generateEditForLevel(SEED, 0, "all").reference);
  });

  it("Voltar aos níveis exits focused practice and resumes saved level", () => {
    const store = memoryStore({
      [VIM_EDIT_SETTINGS_KEY]: JSON.stringify({ drill: "learn", durationS: 60, level: 5 }),
    });
    openFromTree(store, "Aprender");
    const lesson = curriculumLessonById("edit-line-ops") as CurriculumLesson;
    fireEvent.click(screen.getByRole("button", { name: new RegExp(lesson.title) }));
    fireEvent.click(screen.getByRole("button", { name: "Pular para Praticar" }));
    press(lesson.exercises[0].reference);
    press(lesson.exercises[2].reference);
    fireEvent.click(screen.getByRole("button", { name: "Treinar" }));

    expect(screen.getByTestId("vim-practice-focus").textContent).toContain(
      `Praticando: ${lesson.title}`,
    );
    expect(screen.queryByRole("checkbox", { name: "Nível automático" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Voltar aos níveis" }));

    expect(screen.queryByTestId("vim-practice-focus")).toBeNull();
    const group = screen.getByRole("radiogroup", { name: "Nível" });
    const level5 = within(group).getByRole<HTMLInputElement>("radio", {
      name: new RegExp(`5.*${EDIT_LEVEL_NAMES[5]}`),
    });
    expect(level5.checked).toBe(true);
    expect(loadVimEditSettings(store).level).toBe(5);
    startRound();
    expect(after().dataset["reference"]).toBe(generateEditForLevel(SEED, 0, 5).reference);
  });

  it("auto-level defaults off, persists toggle and target accuracy, and updates level at round end", () => {
    const { store } = setup(storeWith(4, 30, "off"));
    const autoCheck = screen.getByRole<HTMLInputElement>("checkbox", { name: "Nível automático" });
    expect(autoCheck.checked).toBe(false);
    expect(loadAdaptiveSettings(store).autoLevel["vim-edit"]).toBe(false);
    expect(screen.queryByRole("radiogroup", { name: "Meta de acerto" })).toBeNull();

    fireEvent.click(autoCheck);
    expect(autoCheck.checked).toBe(true);
    expect(loadAdaptiveSettings(store).autoLevel["vim-edit"]).toBe(true);
    expect(screen.getByRole("radiogroup", { name: "Nível" }).className).toContain("off");
    const targetGroup = screen.getByRole("radiogroup", { name: "Meta de acerto" });
    fireEvent.click(within(targetGroup).getByRole("radio", { name: "90%" }));
    expect(loadAdaptiveSettings(store).targetAccuracy).toBe(0.9);

    startRound();
    for (let i = 0; i < 6; i++) {
      fireEvent.keyDown(box(), { key: "Enter", ctrlKey: true });
    }
    advance(31_000);
    expect(loadVimEditSettings(store).level).toBe(3);
  });

  it("summary and trend are isolated by level and duration", () => {
    const now = clock.wallTime();
    const store = storeWith(1, 60, "off");
    appendVimEditResult(store, {
      version: 1,
      kind: "edit",
      level: 1,
      durationS: 60,
      seed: 1,
      reached: 5,
      skipped: 0,
      efficiency: 0.9,
      finishedAt: now - 14 * DAY_MS,
      assisted: false,
    });
    appendVimEditResult(store, {
      version: 1,
      kind: "edit",
      level: 1,
      durationS: 60,
      seed: 2,
      reached: 9,
      skipped: 0,
      efficiency: 0.9,
      finishedAt: now,
      assisted: false,
    });
    appendVimEditResult(store, {
      version: 1,
      kind: "edit",
      level: 2,
      durationS: 60,
      seed: 3,
      reached: 14,
      skipped: 0,
      efficiency: 0.9,
      finishedAt: now,
      assisted: false,
    });
    appendVimEditResult(store, {
      version: 1,
      kind: "edit",
      level: 1,
      durationS: 30,
      seed: 4,
      reached: 4,
      skipped: 0,
      efficiency: 0.9,
      finishedAt: now,
      assisted: false,
    });
    appendVimEditResult(store, {
      version: 1,
      kind: "edit",
      durationS: 60,
      seed: 5,
      reached: 99,
      skipped: 0,
      efficiency: 0.9,
      finishedAt: now,
      assisted: false,
    });

    setup(store);
    const l1Summary = screen.getByTestId("vim-summary").textContent ?? "";
    expect(l1Summary).toContain("Melhor9edições");
    expect(l1Summary).toContain("Média das últimas 107edições");
    expect(l1Summary).toContain("edições por semana");

    const group = screen.getByRole("radiogroup", { name: "Nível" });
    fireEvent.click(
      within(group).getByRole("radio", { name: new RegExp(`2.*${EDIT_LEVEL_NAMES[2]}`) }),
    );
    const l2Summary = screen.getByTestId("vim-summary").textContent ?? "";
    expect(l2Summary).toContain("Melhor14edições");
    expect(l2Summary).not.toContain("99");

    fireEvent.click(
      within(group).getByRole("radio", { name: new RegExp(`1.*${EDIT_LEVEL_NAMES[1]}`) }),
    );
    fireEvent.click(
      within(screen.getByRole("radiogroup", { name: "Duração" })).getByRole("radio", {
        name: "30 s",
      }),
    );
    expect(screen.getByTestId("vim-summary").textContent).toContain("Melhor4edições");
  });

  it("Todos is selectable, has its own summary/trend, and disables auto-level", () => {
    const store = storeWith(1, 60, "off");
    store.setItem(
      "popis.adaptive.v1",
      JSON.stringify({
        ...DEFAULT_ADAPTIVE_SETTINGS,
        autoLevel: { ...DEFAULT_ADAPTIVE_SETTINGS.autoLevel, "vim-edit": true },
      }),
    );
    appendVimEditResult(store, {
      version: 1,
      kind: "edit",
      level: "all",
      durationS: 60,
      seed: 1,
      reached: 16,
      skipped: 0,
      efficiency: 0.9,
      finishedAt: clock.wallTime(),
      assisted: false,
    });
    appendVimEditResult(store, {
      version: 1,
      kind: "edit",
      level: 1,
      durationS: 60,
      seed: 2,
      reached: 5,
      skipped: 0,
      efficiency: 0.9,
      finishedAt: clock.wallTime(),
      assisted: false,
    });

    setup(store);
    const group = screen.getByRole("radiogroup", { name: "Nível" });
    fireEvent.click(within(group).getByRole("radio", { name: "Todos" }));

    expect(loadVimEditSettings(store).level).toBe("all");
    expect(screen.getByTestId("vim-summary").textContent).toContain("Melhor16edições");
    const autoCheck = screen.getByRole<HTMLInputElement>("checkbox", { name: "Nível automático" });
    expect(autoCheck.disabled).toBe(true);
    expect(autoCheck.checked).toBe(false);
    expect(screen.queryByRole("radiogroup", { name: "Meta de acerto" })).toBeNull();

    startRound();
    fireEvent.keyDown(box(), { key: "Enter", ctrlKey: true });
    advance(61_000);
    expect(loadVimEditSettings(store).level).toBe("all");
  });

  it("a dead key typed through composition acts as the key itself", () => {
    setup(storeWith(1), SEED, true);
    const lines = (code().textContent ?? "").split("\n");
    // The dead key itself is not prevented: the browser must compose it.
    expect(fireEvent.keyDown(box(), { key: "Dead" })).toBe(true);
    fireEvent.compositionEnd(box(), { target: { value: "$" } });
    const cursor = screen.getByTestId("vim-cursor");
    const line = Number(cursor.dataset["line"]);
    expect(Number(cursor.dataset["col"])).toBe((lines[line] ?? "").length - 1);
    expect(box().value).toBe("");
  });

  it("text typed without a key event is read as keys", () => {
    setup(storeWith(1), SEED, true);
    const start = Number(screen.getByTestId("vim-cursor").dataset["col"]);
    fireEvent.change(box(), { target: { value: "$" } });
    expect(Number(screen.getByTestId("vim-cursor").dataset["col"])).not.toBe(start);
    expect(box().value).toBe("");
  });

  it("keys during a composition are left to the browser and their text waits for its end", () => {
    setup(storeWith(1), SEED, true);
    const start = Number(screen.getByTestId("vim-cursor").dataset["col"]);
    expect(fireEvent.keyDown(box(), { key: "$", isComposing: true })).toBe(true);
    fireEvent.input(box(), { target: { value: "$" }, isComposing: true });
    expect(Number(screen.getByTestId("vim-cursor").dataset["col"])).toBe(start);
    expect(box().value).toBe("$");
  });

  it("clicking the code puts the focus back on the key box", () => {
    setup(storeWith(), SEED, true);
    box().blur();
    fireEvent.click(code());
    expect(document.activeElement).toBe(box());
  });

  it("the duration option restarts the round and is saved", () => {
    const { store } = setup();
    fireEvent.click(
      within(screen.getByRole("radiogroup", { name: "Duração" })).getByRole("radio", {
        name: "30 s",
      }),
    );
    expect(loadVimEditSettings(store).durationS).toBe(30);
    startRound();
    expect(screen.getByTestId("vim-time").textContent).toBe("30 s");
  });

  it("the Movimento item goes back to the motion drill", () => {
    const store = openFromTree(storeWith(), "Edição");
    fireEvent.click(screen.getByRole("radio", { name: "Movimento" }));
    expect(
      within(screen.getByRole("radiogroup", { name: "Nível" })).getByRole("radio", {
        name: "1 · Setas",
      }),
    ).toBeTruthy();
    expect(screen.queryByRole("radio", { name: "1 · Operadores" })).toBeNull();
    expect(loadVimEditSettings(store).drill).toBe("motion");
  });

  it("the commands panel lists the operators and the text objects with .cmd buttons", () => {
    const { onLearn } = setup();
    const panel = screen.getByRole<HTMLDetailsElement>("group", { name: "Comandos" });
    expect(panel.open).toBe(false);
    fireEvent.click(panel.querySelector("summary")!);
    for (const keys of ["d", "c", "y", "iw", "aw", "i(", 'i"', "u", "."]) {
      expect(within(panel).getByText(keys, { selector: "kbd" })).toBeTruthy();
    }
    expect(within(panel).queryByRole("button", { name: "aprender" })).toBeNull();
    const firstBtn = panel.querySelector<HTMLButtonElement>("button.cmd");
    expect(firstBtn).not.toBeNull();
    fireEvent.click(firstBtn!);
    expect(onLearn).toHaveBeenCalledTimes(1);
  });

  it("the end shows the reached edits, the efficiency and better than the reference", () => {
    let seed = SEED;
    while (!generateEditForLevel(seed, 0, 3).reference.endsWith("<Esc>")) seed++;
    const { store } = setup(storeWith(3), seed, true);
    const first = generateEditForLevel(seed, 0, 3);
    const keys = parseKeys(first.reference);
    const expectedEfficiency = `${String(Math.round((keys.length / (keys.length - 1)) * 100))}%`;
    // Finishing in insert mode uses one key less than the reference.
    press(keys.slice(0, -1).join(""));
    advance(61_000);
    expect(screen.getByTestId("vim-reached").textContent).toBe("1");
    expect(screen.getByTestId("vim-efficiency").textContent).toBe(expectedEfficiency);
    expect(screen.getByTestId("vim-better").textContent).toBe("melhor que a referência");
    expect(loadVimEditResults(store)).toHaveLength(1);
    expect(loadVimEditResults(store)[0]).toMatchObject({
      kind: "edit",
      level: 3,
      reached: 1,
      durationS: 60,
    });
  });

  it("the summary is for the edit drill alone and Configurar/Esc return to page 1", () => {
    // T21 AC-1/AC-4: empty store defaults to "auto" (assisted), so set preview "off" to test unassisted summary.
    setup(storeWith(1, 60, "off"));
    expect(screen.getByTestId("vim-summary").textContent).toBe(
      "Nenhuma rodada nesta configuração. Enter começa a primeira.",
    );
    startRound();
    press(generateEditForLevel(SEED, 0, 1).reference);
    advance(61_000);
    fireEvent.click(screen.getByRole("button", { name: "Jogar de novo" }));
    expect(screen.getByRole("textbox", { name: "Teclas do Vim" })).toBeTruthy();

    press("<Esc>");
    advance(61_000);
    fireEvent.click(screen.getByRole("button", { name: "Configurar" }));
    const summary = screen.getByTestId("vim-summary").textContent ?? "";
    expect(summary).toContain("Melhor1edições");
    expect(summary).toContain("Média das últimas 101edições");

    startRound();
    press("<Esc>");
    advance(61_000);
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.getByRole("region", { name: "Configuração" })).toBeTruthy();
  });

  it("shows recommendations for stalled edit kinds and opens vim-edit daily blocks at the recommended level", () => {
    const now = clock.wallTime();
    const store = storeWith(6, 60, "off");
    const events = Array.from({ length: 22 }, (_, i) => ({
      at: now - (22 - i) * DAY_MS,
      drill: "vim.edit" as const,
      config: "L1",
      kc: "delete-word",
      ok: i % 3 === 0,
      timeMs: 3200,
      extra: { seed: 1, i, keys: 4, min: 2, sol: "dw", skipped: i % 3 !== 0, snippet: "cpp-1" },
    }));
    recordEvents(store, events, now);

    const onLearn = vi.fn();
    const view = render(
      <VimScreen
        clock={clock}
        store={store}
        newSeed={() => SEED}
        onBack={vi.fn()}
        onLearn={onLearn}
      />,
    );
    expect(screen.getByTestId("recommendations").textContent).toContain(
      EDIT_KIND_LABELS["delete-word"],
    );
    fireEvent.click(screen.getByRole("button", { name: "Ver lição no Aprender" }));
    expect(onLearn).toHaveBeenCalled();
    view.unmount();

    render(<App clock={clock} store={store} newSeed={() => SEED} />);
    fireEvent.click(screen.getByRole("radio", { name: "Treino do dia" }));
    const dailyList = screen.getByTestId("daily-blocks");
    const blocks = within(dailyList).getAllByRole("listitem");
    const editBlock = blocks.find((li) => (li.textContent ?? "").includes("delete-word"));
    expect(editBlock).toBeDefined();
    fireEvent.click(within(editBlock!).getByRole("button", { name: "Abrir treino" }));
    expect(screen.getByRole("heading", { level: 1, name: "Vim" })).toBeTruthy();
    expect(
      within(screen.getByRole("navigation", { name: "Vim" }))
        .getByRole("button", { name: "Edição" })
        .getAttribute("aria-pressed"),
    ).toBe("true");
    expect(loadVimEditSettings(store).level).toBeGreaterThanOrEqual(1);
    expect(loadVimEditSettings(store).level).toBeLessThanOrEqual(7);
  });

  it("restarts the edit round when Enter is pressed on Result", () => {
    setup(storeWith(1, 30));
    startRound();
    press("l");
    advance(31_000);
    expect(screen.getByTestId("result")).toBeTruthy();

    fireEvent.keyDown(window, { key: "Enter" });
    expect(screen.queryByTestId("result")).toBeNull();
    expect(screen.getByTestId("vim-time").textContent).toBe("30 s");
  });
});
