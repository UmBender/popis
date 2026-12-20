// @vitest-environment jsdom
import { existsSync, readFileSync } from "node:fs";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { manualClock, type ManualClock } from "../../core/clock";
import { DEFAULT_ARITHMETIC, type ArithmeticSettings } from "../../gen/arithmetic";
import { division, type DivisionSettings } from "../../gen/division";
import {
  HISTORY_KEY,
  memoryStore,
  SETTINGS_KEY,
  type KeyValueStore,
  type SessionRecord,
} from "../../storage/history";
import { App } from "../App";
import { leaveHome } from "../testing/leaveHome";
import { Reference } from "./panel";
import { DEFAULT_PREFS, loadPrefs, SHELL_KEY } from "./prefs";
import { ITEMS } from "./sections";
import { isField, Shell, type TreeState } from "./Shell";

// T18: the editor window around every screen.

const SEED = 5;

/** Always "1 + 1". */
const ONE_PLUS_ONE: ArithmeticSettings = {
  ...DEFAULT_ARITHMETIC,
  operations: ["add"],
  addLeft: { min: 1, max: 1 },
  addRight: { min: 1, max: 1 },
};

let clock: ManualClock;

beforeEach(() => {
  vi.useFakeTimers();
  clock = manualClock();
});

afterEach(() => {
  vi.useRealTimers();
});

function setup(store: KeyValueStore = memoryStore(), narrow = false) {
  const view = render(<App clock={clock} store={store} newSeed={() => SEED} narrow={narrow} />);
  leaveHome(store);
  return { store, view };
}

function onePlusOne(durationS = 120): KeyValueStore {
  return memoryStore({
    [SETTINGS_KEY]: JSON.stringify({ arithmetic: ONE_PLUS_ONE, durationS }),
  });
}

function advance(ms: number) {
  act(() => {
    clock.advance(ms);
    vi.advanceTimersByTime(ms);
  });
}

const key = (k: string, target: Element = document.body, extra: object = {}) => {
  fireEvent.keyDown(target, { key: k, ...extra });
};
const radio = (name: string) => screen.getByRole<HTMLInputElement>("radio", { name });
const checkedItem = () =>
  screen
    .getAllByRole<HTMLInputElement>("radio")
    .find((r) => r.checked)
    ?.getAttribute("aria-label");
/** The group button, closed (▸) or open (▾). */
const groupButton = (label: string, open: boolean) =>
  screen.getByRole("button", { name: `${open ? "▾" : "▸"} ${label}` });
const groupButtons = () =>
  Array.from(document.querySelectorAll<HTMLButtonElement>(".tree button.folder"));
const groupNames = () => groupButtons().map((b) => b.textContent);
/** Labels of the open groups. */
const openGroups = () =>
  groupButtons()
    .filter((b) => b.getAttribute("aria-expanded") === "true")
    .map((b) => (b.textContent ?? "").slice(2));
const notes = () =>
  Array.from(document.querySelectorAll(".tree .group-note")).map((n) => n.textContent);
const bodyOf = (label: string, open: boolean): HTMLElement => {
  const body = groupButton(label, open).closest(".tree-folder")?.querySelector(".group-body");
  if (!(body instanceof HTMLElement)) throw new Error(`no body for ${label}`);
  return body;
};
/** The Shell alone, with a tree built from `over`. */
function renderShell(over: Partial<TreeState>) {
  const tree: TreeState = {
    item: null,
    closed: [],
    reviewCount: 0,
    touch: false,
    onChoose: () => undefined,
    onFolder: () => undefined,
    onStart: () => undefined,
    onBack: () => undefined,
    ...over,
  };
  return render(
    <Shell
      right={null}
      tree={tree}
      narrow={false}
      onHome={() => undefined}
      collapsed={false}
      onCollapsed={() => undefined}
    >
      <p>main</p>
    </Shell>,
  );
}
const menuButton = () => screen.getByRole("button", { name: "Menu" });
const start = () => {
  fireEvent.click(screen.getByRole("button", { name: "Começar" }));
};
const answer = (text: string) => {
  fireEvent.change(screen.getByRole("textbox", { name: "Resposta" }), {
    target: { value: text },
  });
};

/** A finished round with `score` right answers. */
function round(score: number, finishedAt: number): SessionRecord {
  return {
    version: 1,
    mode: "arithmetic",
    finishedAt,
    durationMs: 120_000,
    seed: 1,
    params: DEFAULT_ARITHMETIC,
    log: Array.from({ length: score }, () => ({
      problem: { skill: "arithmetic.add", prompt: "1 + 1", answer: "2", seed: 1, params: null },
      outcome: "correct" as const,
      timeMs: 1000,
      corrections: 0,
    })),
  };
}

function reviewStore(): KeyValueStore {
  const params: DivisionSettings = { kinds: ["floor"] };
  const problems = [1, 2, 3].map((seed) => division.generate(seed, params));
  const record: SessionRecord = {
    version: 1,
    mode: "division",
    finishedAt: 0,
    durationMs: 30_000,
    seed: 1,
    params,
    log: problems.map((problem) => ({ problem, outcome: "skipped", timeMs: 1000, corrections: 0 })),
  };
  return memoryStore({ [HISTORY_KEY]: JSON.stringify([record]) });
}

describe("shell window", () => {
  it("brand link calls onHome", () => {
    setup();
    fireEvent.click(radio("Primos"));
    const link = within(screen.getByTestId("shell-bar")).getByRole("link", { name: "popis" });
    expect(link.getAttribute("href")).toBe("./");
    fireEvent.click(link);
    expect(screen.getByRole("heading", { level: 1, name: "Início" })).toBeTruthy();
    expect(radio("Primos").checked).toBe(false);
  });

  it("top bar shows menu button, popis link and brand without path segments or status bar", () => {
    setup();
    const bar = screen.getByTestId("shell-bar");
    expect(within(bar).getByRole("button", { name: "Menu" })).toBeTruthy();
    expect(within(bar).getByRole("link", { name: "popis" })).toBeTruthy();
    expect(within(bar).getByTestId("brand-acronym")).toBeTruthy();
    expect(screen.queryByTestId("shell-path")).toBeNull();
    expect(screen.queryByTestId("shell-status")).toBeNull();
    expect(screen.queryByTestId("round-exit-hint")).toBeNull();
    fireEvent.click(radio("Primos"));
    expect(screen.queryByTestId("shell-path")).toBeNull();
    expect(bar.textContent).not.toContain("popis/cálculo");
  });

  it("the tree is a radio group of folders with the active item checked", () => {
    setup();
    const tree = screen.getByRole("radiogroup", { name: "Treinos" });
    expect(within(tree).getByRole("button", { name: /Cálculo/ })).toBeTruthy();
    expect(radio("Aritmética").checked).toBe(true);
    expect(within(tree).getAllByRole("radio")).toHaveLength(ITEMS.length);
  });

  it("no tree item shows a shortcut number", () => {
    setup(reviewStore());
    const tree = screen.getByRole("radiogroup", { name: "Treinos" });
    for (const r of within(tree).getAllByRole("radio")) {
      const label = r.closest("label");
      expect(label?.querySelector("kbd")).toBeNull();
    }
    expect(radio("Fatoração").closest("label")?.textContent).toBe("Fatoração");
    expect(radio("Revisar").closest("label")?.textContent).toBe("Revisar3");
  });

  it("the Revisar item shows how many questions there are to review", () => {
    setup(reviewStore());
    expect(screen.getByTestId("tree-review-count").textContent).toBe("3");
  });

  it("the game hides the tree and shows the discrete Esc exit hint", () => {
    setup();
    start();
    expect(screen.queryByRole("radiogroup", { name: "Treinos" })).toBeNull();
    expect(screen.queryByTestId("shell-status")).toBeNull();
    expect(screen.queryByTestId("shell-path")).toBeNull();
    const hint = screen.getByTestId("round-exit-hint").textContent?.replace(/\s+/g, " ").trim();
    expect(hint).toBe("Esc para sair");
  });

  it("the results screen hides the exit hint and status bar", () => {
    setup(onePlusOne(30));
    start();
    advance(31_000);
    expect(screen.getByTestId("results-solved")).toBeTruthy();
    expect(screen.queryByTestId("shell-path")).toBeNull();
    expect(screen.queryByTestId("shell-status")).toBeNull();
    expect(screen.queryByTestId("round-exit-hint")).toBeNull();
  });

  it("text typing hides the tree while a round runs", () => {
    setup();
    fireEvent.click(radio("Texto"));
    expect(screen.getByRole("radiogroup", { name: "Treinos" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Começar" }));
    expect(screen.queryByRole("radiogroup", { name: "Treinos" })).toBeNull();
  });
});

describe("shell keyboard", () => {
  it("removed menu keys (j, k, h, l, arrows, digits, m, ?) do nothing", () => {
    setup();
    for (const k of [
      "j",
      "k",
      "h",
      "l",
      "ArrowDown",
      "ArrowUp",
      "ArrowLeft",
      "ArrowRight",
      "1",
      "2",
      "3",
      "7",
      "9",
      "m",
      "?",
    ]) {
      key(k);
    }
    expect(checkedItem()).toBe("Aritmética");
    expect(openGroups()).toEqual(["Cálculo"]);
    expect(menuButton().getAttribute("aria-expanded")).toBe("true");
    expect(screen.queryByRole("dialog", { name: "Atalhos" })).toBeNull();
  });

  it("Enter on a focused tree radio picks the item without starting", () => {
    setup();
    const target = radio("Fatoração");
    target.focus();
    key("Enter", target);
    expect(checkedItem()).toBe("Fatoração");
    expect(screen.queryByTestId("prompt")).toBeNull();
  });

  it("Enter on the mode panel starts the round", () => {
    setup();
    key("Enter");
    expect(screen.getByTestId("prompt")).toBeTruthy();
  });

  it("clicking a closed group opens it and closes the open one, and clicking the open group closes it", () => {
    setup();
    fireEvent.click(groupButton("Maratona", false));
    expect(groupButton("Maratona", true)).toBeTruthy();
    expect(groupButton("Cálculo", false)).toBeTruthy();
    expect(openGroups()).toEqual(["Maratona"]);
    fireEvent.click(groupButton("Maratona", true));
    expect(openGroups()).toEqual([]);
    expect(checkedItem()).toBe("Aritmética");
  });

  it("keys typed in a text field are not captured", () => {
    setup();
    const field = screen.getByRole("spinbutton", { name: "Adição e subtração: A mínimo" });
    key("Enter", field);
    expect(screen.queryByTestId("prompt")).toBeNull();
    expect(checkedItem()).toBe("Aritmética");
    expect(menuButton().getAttribute("aria-expanded")).toBe("true");
  });

  it("Esc on a screen item goes back to the last mode", () => {
    setup();
    fireEvent.click(radio("Fatoração"));
    fireEvent.click(radio("Dados"));
    key("Escape");
    expect(checkedItem()).toBe("Fatoração");
  });

  it("Esc on the results goes back to the menu", () => {
    setup(onePlusOne(30));
    start();
    advance(31_000);
    key("Escape");
    expect(screen.getByRole("button", { name: "Começar" })).toBeTruthy();
  });

  it("r on the results does nothing and Revisar erros button opens Revisar", () => {
    setup(onePlusOne(30));
    start();
    advance(31_000);
    key("r");
    expect(screen.getByTestId("results-solved")).toBeTruthy();
    expect(screen.queryByRole("heading", { level: 1, name: "Revisar" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Revisar erros" }));
    expect(checkedItem()).toBe("Revisar");
    expect(screen.getByRole("heading", { level: 1, name: "Revisar" })).toBeTruthy();
  });

  it("Enter on the results page plays again", () => {
    setup(onePlusOne(30));
    start();
    advance(31_000);
    key("Enter");
    expect(screen.getByTestId("prompt")).toBeTruthy();
  });
});

describe("grouped menu", () => {
  // T79 AC-2: a closed group shows its name and a first-read note.
  it("the home screen shows the six groups closed, each with its note", () => {
    render(<App clock={clock} store={memoryStore()} newSeed={() => SEED} narrow={false} />);
    expect(groupNames()).toEqual([
      "▸ Hoje",
      "▸ Cálculo",
      "▸ Código",
      "▸ Maratona",
      "▸ Referência",
      "▸ Agenda",
    ]);
    expect(openGroups()).toEqual([]);
    expect(notes()).toEqual([
      "Treino do dia, revisão e evolução",
      "Contas, álgebra e números",
      "Digitação, Vim, GDB, Shell e Regex",
      "Erros, WA, STL e placar",
      "C++, Python, KACTL e Biblioteca",
      "Próximos contests",
    ]);
  });

  it("the Hoje note counts the questions to review", () => {
    render(<App clock={clock} store={reviewStore()} newSeed={() => SEED} narrow={false} />);
    expect(notes()[0]).toBe("3 para revisar");
  });

  it("an open group hides its note and the closed ones keep theirs", () => {
    setup();
    expect(notes()).toEqual([
      "Treino do dia, revisão e evolução",
      "Digitação, Vim, GDB, Shell e Regex",
      "Erros, WA, STL e placar",
      "C++, Python, KACTL e Biblioteca",
      "Próximos contests",
    ]);
    const folder = groupButton("Cálculo", true).closest(".tree-folder");
    expect(folder?.querySelector(".group-note")).toBeNull();
  });

  it("a group note comes from tree notes and falls back to the description", () => {
    renderShell({ notes: { maratona: "12 rodadas", hoje: "ignorada" }, reviewCount: 2 });
    expect(notes()).toEqual([
      "2 para revisar",
      "Contas, álgebra e números",
      "Digitação, Vim, GDB, Shell e Regex",
      "12 rodadas",
      "C++, Python, KACTL e Biblioteca",
      "Próximos contests",
    ]);
  });

  it("a group note sits right below its button, outside it", () => {
    renderShell({});
    const button = groupButton("Agenda", false);
    const note = button.nextElementSibling;
    expect(note?.tagName).toBe("P");
    expect(note?.className).toBe("group-note");
    expect(button.textContent).toBe("▸ Agenda");
  });

  it("a closed group body is inert but stays in the DOM and in the accessibility tree", () => {
    setup();
    const closed = bodyOf("Maratona", false);
    expect(closed.getAttribute("data-open")).toBe("false");
    expect(closed.hasAttribute("inert")).toBe(true);
    expect(closed.hasAttribute("hidden")).toBe(false);
    expect(closed.getAttribute("aria-hidden")).toBeNull();
    expect(within(closed).getByRole("radio", { name: "Placar" })).toBeTruthy();
    const open = bodyOf("Cálculo", true);
    expect(open.getAttribute("data-open")).toBe("true");
    expect(open.hasAttribute("inert")).toBe(false);
  });

  it("only the Código group shows a topic line per folder", () => {
    setup();
    const topics = Array.from(document.querySelectorAll(".group-topic")).map((t) => t.textContent);
    expect(topics).toEqual(["Digitação", "Vim", "GDB", "Shell", "Regex"]);
    expect(bodyOf("Código", false).querySelectorAll(".group-topic")).toHaveLength(5);
  });

  // T79 AC-3: one group open at a time, by click.
  it("clicking an item of another group opens that group", () => {
    setup();
    fireEvent.click(radio("Placar"));
    expect(checkedItem()).toBe("Placar");
    expect(openGroups()).toEqual(["Maratona"]);
  });

  it("each group change calls onFolder with the group id and whether it opens", () => {
    const onFolder = vi.fn();
    renderShell({ item: "primes", onFolder });
    expect(openGroups()).toEqual(["Cálculo"]);
    fireEvent.click(groupButton("Agenda", false));
    expect(onFolder).toHaveBeenLastCalledWith("agenda", true);
    fireEvent.click(groupButton("Agenda", true));
    expect(onFolder).toHaveBeenLastCalledWith("agenda", false);
  });

  it("the Shell ignores tree closed and opens the group of the item", () => {
    renderShell({ item: "vim-learn", closed: ["vim", "codigo"] });
    expect(openGroups()).toEqual(["Código"]);
  });
});

describe("collapsible menu", () => {
  it("☰ collapses and opens the tree on desktop and controls it", () => {
    setup();
    const button = menuButton();
    expect(button.getAttribute("aria-expanded")).toBe("true");
    expect(document.getElementById(button.getAttribute("aria-controls") ?? "")).not.toBeNull();
    fireEvent.click(button);
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByRole("radiogroup", { name: "Treinos" })).toBeNull();
    fireEvent.click(button);
    expect(screen.getByRole("radiogroup", { name: "Treinos" })).toBeTruthy();
  });

  it("clicking ☰ collapses the tree and the state is saved", () => {
    const { store, view } = setup();
    fireEvent.click(menuButton());
    expect(screen.queryByRole("radiogroup", { name: "Treinos" })).toBeNull();
    view.unmount();
    setup(store);
    expect(screen.queryByRole("radiogroup", { name: "Treinos" })).toBeNull();
    expect(menuButton().getAttribute("aria-expanded")).toBe("false");
  });

  it("the narrow drawer is closed at first and opens as a modal dialog", () => {
    setup(memoryStore(), true);
    expect(screen.queryByRole("radiogroup", { name: "Treinos" })).toBeNull();
    fireEvent.click(menuButton());
    const drawer = screen.getByRole("dialog", { name: "Treinos" });
    expect(drawer.getAttribute("aria-modal")).toBe("true");
    expect(menuButton().getAttribute("aria-expanded")).toBe("true");
    expect(drawer.contains(document.activeElement)).toBe(true);
  });

  it("choosing an item closes the drawer and focus returns to ☰", () => {
    setup(memoryStore(), true);
    fireEvent.click(menuButton());
    fireEvent.click(radio("Primos"));
    expect(screen.queryByRole("dialog", { name: "Treinos" })).toBeNull();
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Primos");
    expect(document.activeElement).toBe(menuButton());
  });

  it("choosing the item already chosen still closes the drawer", () => {
    setup(memoryStore(), true);
    fireEvent.click(menuButton());
    fireEvent.click(radio("Aritmética"));
    expect(screen.queryByRole("dialog", { name: "Treinos" })).toBeNull();
  });

  it("Esc closes the drawer and focus returns to ☰", () => {
    setup(memoryStore(), true);
    fireEvent.click(menuButton());
    key("Escape", document.activeElement ?? document.body);
    expect(screen.queryByRole("dialog", { name: "Treinos" })).toBeNull();
    expect(document.activeElement).toBe(menuButton());
  });

  it("a tap outside the drawer closes it", () => {
    setup(memoryStore(), true);
    fireEvent.click(menuButton());
    fireEvent.click(screen.getByTestId("shell-backdrop"));
    expect(screen.queryByRole("dialog", { name: "Treinos" })).toBeNull();
  });

  it("☰ again closes the drawer", () => {
    setup(memoryStore(), true);
    fireEvent.click(menuButton());
    fireEvent.click(menuButton());
    expect(screen.queryByRole("dialog", { name: "Treinos" })).toBeNull();
  });

  it("Tab inside the open drawer stays inside it and visits unchecked items", () => {
    setup(memoryStore(), true);
    fireEvent.click(menuButton());
    const drawer = screen.getByRole("dialog", { name: "Treinos" });
    for (const r of within(drawer).getAllByRole("radio")) {
      expect(r.hasAttribute("name")).toBe(false);
    }
    fireEvent.click(within(drawer).getByRole("button", { name: "▸ Agenda" }));
    const contests = within(drawer).getByRole<HTMLInputElement>("radio", { name: "Contests" });
    expect(contests.checked).toBe(false);
    const first = within(drawer).getByRole("button", { name: "▸ Hoje" });
    first.focus();
    key("Tab", first, { shiftKey: true });
    expect(document.activeElement).toBe(contests);
    key("Tab", contests);
    expect(document.activeElement).toBe(first);
  });
});

const ORDER = ["title", "options", "area", "history", "reference"];
const CODE_CONFIG_ORDER = ["title", "options", "reference", "history"];
const CODE_CONFIG_ITEMS = new Set([
  "vim-motion",
  "vim-edit",
  "gdb-commands",
  "gdb-output",
  "gdb-session",
  "shell-commands",
  "regex-practice",
  "compile-read",
  "wa-hunt",
  "stl",
  "icpc",
]);

describe("panel order", () => {
  for (const item of ITEMS) {
    it(`the ${item.id} panel keeps expected panel order`, () => {
      setup();
      fireEvent.click(radio(item.ariaLabel ?? item.label));
      const blocks = Array.from(document.querySelectorAll<HTMLElement>("[data-panel]")).map(
        (el) => el.dataset["panel"] ?? "",
      );
      expect(blocks[0]).toBe("title");
      expect(blocks).toContain("options");
      const order = CODE_CONFIG_ITEMS.has(item.id) ? CODE_CONFIG_ORDER : ORDER;
      const ranks = blocks.map((b) => order.indexOf(b));
      expect(ranks.every((r) => r >= 0)).toBe(true);
      expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
      for (const ref of document.querySelectorAll<HTMLDetailsElement>("[data-panel=reference]")) {
        expect(ref.tagName).toBe("DETAILS");
        expect(ref.open).toBe(false);
      }
    });
  }

  it("a reference panel opened stays open after a reload and can be closed", () => {
    const { store, view } = setup();
    fireEvent.click(radio("Movimento"));
    const ref = document.querySelector<HTMLDetailsElement>("[data-panel=reference]");
    if (ref === null) throw new Error("no reference panel");
    ref.open = true;
    fireEvent(ref, new Event("toggle"));
    view.unmount();
    setup(store);
    fireEvent.click(radio("Movimento"));
    const reopened = document.querySelector<HTMLDetailsElement>("[data-panel=reference]");
    expect(reopened?.open).toBe(true);
    if (reopened === null) throw new Error("no reference panel");
    reopened.open = false;
    fireEvent(reopened, new Event("toggle"));
    expect(reopened.open).toBe(false);
  });

  it("the mode panel shows the title, the one-line description and Começar with Enter", () => {
    setup();
    const title = document.querySelector("[data-panel=title]");
    expect(title?.textContent).toContain("Aritmética");
    expect(title?.textContent).toContain("Responda o máximo de contas");
    expect(screen.getByRole("button", { name: "Começar" }).textContent).toContain("Enter");
  });

  it("the mode panel shows the last 10 rounds with the best and the mean", () => {
    const scores = [1, 2, 30, 40, 10, 20, 30, 40, 50, 60, 70, 80];
    const store = memoryStore({
      [HISTORY_KEY]: JSON.stringify(scores.map((s, i) => round(s, i))),
    });
    setup(store);
    const history = screen.getByTestId("mode-history");
    expect(history.textContent).toContain("Melhor");
    expect(history.textContent).toContain("80");
    expect(history.textContent).toContain("Média das últimas 10");
    expect(history.textContent).toContain("43");
    const chart = within(history).getByRole("img", { name: "Acertos nas últimas 30 rodadas" });
    expect(chart.getAttribute("viewBox")).toBe("0 0 800 280");
    expect(within(history).getAllByTestId("perf-point")).toHaveLength(12);
  });

  it("an empty history invites the first round", () => {
    setup();
    expect(screen.getByTestId("mode-history").textContent).toBe(
      "Nenhuma rodada nesta configuração. Enter começa a primeira.",
    );
  });
});

describe("verdicts in the game", () => {
  it("the submissions queue stays out of the round and shows in the results", () => {
    setup(onePlusOne(30));
    start();
    const box = screen.getByRole("textbox", { name: "Resposta" });
    answer("2");
    answer("3");
    answer("");
    answer("2");
    expect(screen.queryByRole("list", { name: "Submissões" })).toBeNull();
    expect(document.activeElement).toBe(box);
    advance(31_000);
    const queue = screen.getByRole("list", { name: "Submissões" });
    const marks = within(queue).getAllByRole("listitem");
    expect(marks.map((m) => m.textContent)).toEqual(["AC", "WA", "AC"]);
    expect(marks.at(-1)?.className).toContain("now");
    expect(marks[0]?.className).not.toContain("now");
  });

  it("the prompt is the largest text of the game", () => {
    setup(onePlusOne());
    start();
    expect(screen.getByTestId("prompt").className).toContain("prompt");
  });
});

describe("results scoreboard", () => {
  it("results show the solved count, the pairs and the ICPC scoreboard", () => {
    setup(onePlusOne(30));
    start();
    answer("2");
    answer("3");
    answer("");
    answer("2");
    advance(31_000);
    expect(screen.getByTestId("results-solved").textContent).toBe("2 resolvidas em 30 s");
    const pairs = screen.getByTestId("results-pairs").textContent ?? "";
    expect(pairs).toContain("tentativas erradas1");
    expect(pairs).toContain("puladas0");
    expect(pairs).toContain("seu recorde2");
    const table = screen.getByRole("table", { name: "Placar da rodada" });
    const cells = within(table)
      .getAllByRole("cell")
      .map((c) => c.textContent);
    expect(cells[0]).toBe("Adição");
    expect(cells[1]).toMatch(/^\+\d/);
    expect(cells[2]).toMatch(/^\+1\d/);
    expect(screen.getByTestId("results-seed").textContent).toContain(String(SEED));
    expect(screen.getByRole("button", { name: "Jogar de novo" }).textContent).toContain("Enter");
  });

  it("the record counts the earlier rounds of the same configuration", () => {
    const store = memoryStore({
      [SETTINGS_KEY]: JSON.stringify({ arithmetic: ONE_PLUS_ONE, durationS: 30 }),
      [HISTORY_KEY]: JSON.stringify([{ ...round(9, 0), params: ONE_PLUS_ONE, durationMs: 30_000 }]),
    });
    setup(store);
    start();
    answer("2");
    advance(31_000);
    expect(screen.getByTestId("results-pairs").textContent).toContain("seu recorde9");
  });
});

describe("Dados and tokens", () => {
  it("the Dados item holds the export and import", () => {
    setup();
    expect(screen.queryByRole("button", { name: "Exportar dados" })).toBeNull();
    fireEvent.click(radio("Dados"));
    expect(screen.getByRole("button", { name: "Exportar dados" })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Dados");
  });

  it("app.css defines the text, space and rail tokens of Shell", () => {
    // From the project root: under jsdom, import.meta.url is not a file URL.
    const scale = existsSync("src/ui/scale.css") ? readFileSync("src/ui/scale.css", "utf8") : "";
    const css = readFileSync("src/ui/app.css", "utf8") + scale;
    for (const token of [
      "--text-sm: 0.8125rem",
      "--text-md: 1rem",
      "--text-lg: 1.25rem",
      "--text-xl: 2rem",
      "--text-xxl: 4.5rem",
      "--space-1: 0.25rem",
      "--space-2: 0.5rem",
      "--space-3: 1rem",
      "--space-4: 1.5rem",
      "--space-5: 3rem",
      "--rail: 26ch",
    ]) {
      expect(css).toContain(token);
    }
    // `box-shadow: none` is allowed: the Guia print sheet flattens its cards (T96 AC-8).
    expect(css.replace(/box-shadow:\s*none/g, "")).not.toMatch(
      /box-shadow|gradient\(|border-radius:\s*[1-9]/,
    );
  });
});

describe("shell edge cases", () => {
  it("shell UI text never mentions removed navigation shortcuts", () => {
    const forbidden =
      /j\/k|h\/l|1–9|\? atalhos|m menu|r revisar erros|\bNORMAL\b|\bJOGANDO\b|\bRESULTADO\b/;
    const { view } = setup(onePlusOne(30));
    expect(document.body.textContent ?? "").not.toMatch(forbidden);
    start();
    expect(document.body.textContent ?? "").not.toMatch(forbidden);
    advance(31_000);
    expect(document.body.textContent ?? "").not.toMatch(forbidden);
    view.unmount();
  });

  it("Enter on a non-mode item focuses its area instead of starting a mode", () => {
    setup();
    fireEvent.click(radio("STL"));
    key("Enter");
    expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "Saída do programa" }));
  });

  it("unrelated keys on the results screen keep the results visible", () => {
    setup(onePlusOne(30));
    start();
    advance(31_000);
    key("a");
    expect(screen.getByTestId("results-solved")).toBeTruthy();
  });

  it("useMedia listens to matchMedia changes when narrow is not forced", () => {
    const original = Object.getOwnPropertyDescriptor(window, "matchMedia");
    let matches = false;
    const listeners = new Set<() => void>();
    const removed = vi.fn();
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      value: () => ({
        get matches() {
          return matches;
        },
        addEventListener: (_: string, fn: () => void) => listeners.add(fn),
        removeEventListener: (_: string, fn: () => void) => {
          removed();
          listeners.delete(fn);
        },
      }),
    });
    try {
      const view = render(<App clock={clock} store={memoryStore()} newSeed={() => SEED} />);
      matches = true;
      act(() => {
        for (const fn of listeners) fn();
      });
      fireEvent.click(menuButton());
      expect(screen.getByRole("dialog", { name: "Treinos" })).toBeTruthy();
      view.unmount();
      expect(removed).toHaveBeenCalled();
    } finally {
      if (original !== undefined) Object.defineProperty(window, "matchMedia", original);
      else Reflect.deleteProperty(window, "matchMedia");
    }
  });

  it("loadPrefs and standalone Reference handle fallback values", () => {
    const store = memoryStore({
      [SHELL_KEY]: JSON.stringify({ item: "unknown", closed: "bad", open: 42 }),
    });
    expect(loadPrefs(store)).toEqual(DEFAULT_PREFS);
    expect(isField(null)).toBe(false);
    render(
      <Reference id="orphan" title="Orphan" subtitle="3 comandos">
        body
      </Reference>,
    );
    const group = screen.getByRole<HTMLDetailsElement>("group", { name: "Orphan" });
    expect(group.querySelector("summary")?.textContent).toContain("3 comandos");
    group.open = true;
    fireEvent(group, new Event("toggle"));
    expect(group.open).toBe(true);
  });

  it("shell ignores unmapped keys, Escape on modes, Enter on empty Revisar and keys in selects", () => {
    const store = memoryStore({
      [HISTORY_KEY]: JSON.stringify([
        { ...round(1, 0), params: null, durationMs: 120_000 },
        { ...round(2, 1), params: [], durationMs: 120_000 },
      ]),
    });
    setup(store);
    key("Escape");
    key("a");
    menuButton().focus();
    key("Enter", menuButton());
    expect(screen.queryByRole("textbox", { name: "Resposta" })).toBeNull();
    const duration = screen.getByRole("radio", { name: "2 min" });
    duration.focus();
    key("Enter", duration);
    expect(screen.queryByRole("textbox", { name: "Resposta" })).toBeNull();
    const select = document.createElement("select");
    document.body.appendChild(select);
    key("Enter", select);
    select.remove();
    expect(screen.queryByRole("textbox", { name: "Resposta" })).toBeNull();
    const editable = document.createElement("div");
    Object.defineProperty(editable, "isContentEditable", { value: true });
    document.body.appendChild(editable);
    key("Enter", editable);
    editable.remove();
    expect(screen.queryByRole("textbox", { name: "Resposta" })).toBeNull();
    fireEvent.click(radio("Revisar"));
    key("Enter");
    expect(screen.queryByRole("textbox", { name: "Resposta" })).toBeNull();
  });
});
