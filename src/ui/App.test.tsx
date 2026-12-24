// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { manualClock, type ManualClock } from "../core/clock";
import { deriveSeed } from "../core/rng";
import {
  ALL_ARITHMETIC,
  arithmetic,
  DEFAULT_ARITHMETIC,
  type ArithmeticSettings,
} from "../gen/arithmetic";
import { DEFAULT_FACTORING, factoring, type FactoringSettings } from "../gen/factoring";
import { algebra, type AlgebraSettings } from "../gen/algebra";
import { division, DIVISION_KINDS, type DivisionSettings } from "../gen/division";
import { absolute } from "../gen/absolute";
import type { Problem } from "../core/problem";
import { estimation, type EstimationSettings } from "../gen/estimation";
import { primes, type PrimesSettings } from "../gen/primes";
import { sums, type SumsSettings } from "../gen/sums";
import { arithmeticForLevel, estimationForLevel, sumsForLevel } from "../stats/elo";
import { loadAllEvents } from "../storage/events";
import {
  appendSession,
  DEFAULT_SETTINGS,
  HISTORY_KEY,
  loadHistory,
  loadSettings,
  memoryStore,
  saveSettings,
  SETTINGS_KEY,
  type KeyValueStore,
  type SessionRecord,
} from "../storage/history";
import {
  appendDailySession,
  DEFAULT_ADAPTIVE_SETTINGS,
  saveAdaptiveSettings,
} from "../storage/adaptive";
import { loadReviewCards } from "../storage/review";
import { loadVimSettings, saveVimSettings } from "../storage/vim";
import { MODE_IDS } from "../modes";
import { App } from "./App";
import { answerText } from "./format";
import { saveTypingLearn } from "../storage/typing-learn";
import { curriculum } from "../typing/learn/curriculum";
import { leaveHome } from "./testing/leaveHome";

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

function setup(store: KeyValueStore = memoryStore()) {
  render(<App clock={clock} store={store} newSeed={() => SEED} />);
  leaveHome(store);
  return store;
}

function storeWith(arithmetic: ArithmeticSettings, durationS = 120): KeyValueStore {
  return memoryStore({ [SETTINGS_KEY]: JSON.stringify({ arithmetic, durationS }) });
}

/** Moves both the injected clock and the timers forward. */
function advance(ms: number) {
  act(() => {
    clock.advance(ms);
    vi.advanceTimersByTime(ms);
  });
}

function solve(prompt: string): string {
  const match = /^(\d+) ([+−×÷]) (\d+)$/.exec(prompt);
  if (match === null) throw new Error(`unexpected prompt: ${prompt}`);
  const [a, b] = [Number(match[1]), Number(match[3])];
  const result = { "+": a + b, "−": a - b, "×": a * b, "÷": a / b }[match[2] as "+"];
  return String(result);
}

function start() {
  fireEvent.click(screen.getByRole("button", { name: "Começar" }));
}

function answerBox() {
  return screen.getByRole<HTMLInputElement>("textbox", { name: "Resposta" });
}

function type(text: string) {
  fireEvent.change(answerBox(), { target: { value: text } });
}

function prompt() {
  return screen.getByTestId("prompt").textContent;
}

describe("config screen", () => {
  it("config shows the POPIS acronym spelled out with bold initials", () => {
    setup();
    expect(screen.getByRole("heading", { level: 1, name: "Aritmética" })).toBeTruthy();
    const full = screen.getByTestId("brand-acronym");
    expect(full.textContent).toBe("Practice Of Problem-solving In Sprints");
    expect(full.className).toContain("muted");
    const initials = Array.from(full.querySelectorAll("strong")).map((s) => s.textContent);
    expect(initials).toEqual(["P", "O", "P", "I", "S"]);
  });

  it("config offers the five durations with 120 s selected", () => {
    setup();
    const group = screen.getByRole("radiogroup", { name: "Duração" });
    const radios = within(group).getAllByRole<HTMLInputElement>("radio");
    expect(radios.map((r) => r.value)).toEqual(["30", "60", "120", "300", "600"]);
    expect(within(group).getByRole<HTMLInputElement>("radio", { name: "2 min" }).checked).toBe(
      true,
    );
  });

  it("shows the zetamac default ranges with only addition and multiplication enabled", () => {
    setup();
    const value = (name: string) =>
      screen.getByRole<HTMLInputElement>("spinbutton", { name }).value;
    expect(value("Adição e subtração: A mínimo")).toBe("2");
    expect(value("Adição e subtração: B máximo")).toBe("100");
    expect(value("Multiplicação e divisão: A máximo")).toBe("12");
    expect(value("Multiplicação e divisão: B máximo")).toBe("100");
    for (const name of ["Adição", "Multiplicação"]) {
      expect(screen.getByRole<HTMLInputElement>("checkbox", { name }).checked).toBe(true);
    }
    for (const name of ["Subtração", "Divisão"]) {
      expect(screen.getByRole<HTMLInputElement>("checkbox", { name }).checked).toBe(false);
    }
  });

  it("preserves previously saved arithmetic operations including subtraction and division", () => {
    const store = memoryStore({
      [SETTINGS_KEY]: JSON.stringify({
        mode: "arithmetic",
        arithmetic: { ...DEFAULT_ARITHMETIC, operations: ["add", "sub", "mul", "div"] },
        durationS: 120,
      }),
    });
    setup(store);
    for (const name of ["Adição", "Subtração", "Multiplicação", "Divisão"]) {
      expect(screen.getByRole<HTMLInputElement>("checkbox", { name }).checked).toBe(true);
    }
  });

  it("invalid range disables start and explains why", () => {
    setup();
    fireEvent.change(screen.getByRole("spinbutton", { name: "Adição e subtração: A mínimo" }), {
      target: { value: "500" },
    });
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Começar" }).disabled).toBe(true);
    expect(screen.getByRole("alert").textContent).toMatch(/mínimo maior que o máximo/);
  });

  it("no operation disables start", () => {
    setup();
    for (const name of ["Adição", "Multiplicação"]) {
      fireEvent.click(screen.getByRole("checkbox", { name }));
    }
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Começar" }).disabled).toBe(true);
    expect(screen.getByRole("alert").textContent).toMatch(/operação/);
  });
});

describe("typing entry", () => {
  it("the Código item opens Configuração, Enter/Começar opens page 2 hiding tree, and Esc returns", () => {
    setup();
    fireEvent.click(screen.getByRole("radio", { name: "Código" }));
    expect(screen.getByRole("region", { name: "Configuração" })).toBeTruthy();
    expect(screen.queryByTestId("typing-code")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Começar" }));
    expect(screen.getByTestId("typing-code")).toBeTruthy();
    expect(screen.queryByRole("radiogroup", { name: "Treinos" })).toBeNull();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.getByRole("region", { name: "Configuração" })).toBeTruthy();
    expect(screen.getByRole("radiogroup", { name: "Treinos" })).toBeTruthy();
  });
});

describe("text typing entry", () => {
  it("the Texto item opens Configuração, Enter opens page 2 hiding tree, and Esc returns", () => {
    setup();
    fireEvent.click(screen.getByRole("radio", { name: "Texto" }));
    expect(screen.getByRole("region", { name: "Configuração" })).toBeTruthy();
    expect(screen.queryByRole("textbox", { name: "Texto digitado" })).toBeNull();

    fireEvent.keyDown(document.body, { key: "Enter" });
    expect(screen.getByRole("textbox", { name: "Texto digitado" })).toBeTruthy();
    expect(screen.queryByRole("radiogroup", { name: "Treinos" })).toBeNull();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.getByRole("region", { name: "Configuração" })).toBeTruthy();
    expect(screen.getByRole("radiogroup", { name: "Treinos" })).toBeTruthy();
  });
});

describe("vim entry", () => {
  it("the Movimento item opens Configuração, Começar opens page 2 hiding tree, and :q returns", () => {
    setup();
    fireEvent.click(screen.getByRole("radio", { name: "Movimento" }));
    expect(screen.getByRole("region", { name: "Configuração" })).toBeTruthy();
    expect(screen.queryByRole("textbox", { name: "Teclas do Vim" })).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Começar" }));
    const box = screen.getByRole("textbox", { name: "Teclas do Vim" });
    expect(box).toBeTruthy();
    expect(screen.queryByRole("radiogroup", { name: "Treinos" })).toBeNull();

    fireEvent.change(box, { target: { value: ":q" } });
    fireEvent.keyDown(box, { key: "Enter" });
    expect(screen.getByRole("region", { name: "Configuração" })).toBeTruthy();
    expect(screen.getByRole("radiogroup", { name: "Treinos" })).toBeTruthy();
  });
});

describe("game screen", () => {
  it("starting shows a problem, the full time and a focused answer box", () => {
    setup();
    start();
    expect(prompt()).toMatch(/^\d+ [+−×÷] \d+$/);
    expect(screen.getByTestId("timer").textContent).toBe("120 s");
    expect(screen.getByTestId("score").textContent).toBe("0");
    expect(document.activeElement).toBe(answerBox());
  });

  it("correct answer advances without Enter", () => {
    setup();
    start();
    type(solve(prompt() ?? ""));
    expect(screen.getByTestId("score").textContent).toBe("1");
    expect(answerBox().value).toBe("");
  });

  it("wrong answer keeps the problem and the typed text", () => {
    setup();
    start();
    const before = prompt();
    type(String(Number(solve(before ?? "")) + 1));
    expect(prompt()).toBe(before);
    expect(screen.getByTestId("score").textContent).toBe("0");
  });

  it("timer counts down in whole seconds", () => {
    setup();
    start();
    advance(1500);
    expect(screen.getByTestId("timer").textContent).toBe("119 s");
  });

  it.each(MODE_IDS.filter((m) => m !== "review"))(
    "answer box turns off autocapitalize and autocorrect in %s",
    (mode) => {
      setup(memoryStore({ [SETTINGS_KEY]: JSON.stringify({ mode, durationS: 30 }) }));
      start();
      expect(answerBox().getAttribute("autocapitalize")).toBe("off");
      expect(answerBox().getAttribute("autocorrect")).toBe("off");
      expect(answerBox().getAttribute("spellcheck")).toBe("false");
    },
  );

  it("Escape returns to the config without saving", () => {
    const store = setup();
    start();
    fireEvent.keyDown(answerBox(), { key: "Escape" });
    expect(screen.getByRole("button", { name: "Começar" })).toBeTruthy();
    expect(loadHistory(store)).toEqual([]);
  });
});

describe("results screen", () => {
  function playTwoAndFinish(store: KeyValueStore) {
    setup(store);
    start();
    advance(1500);
    type("2");
    advance(500);
    type("2");
    advance(120_000);
  }

  it("results show score, per-operation mean and slowest problems", () => {
    playTwoAndFinish(storeWith(ONE_PLUS_ONE));
    expect(screen.getByTestId("final-score").textContent).toBe("2");

    const perOp = screen.getByRole("table", { name: "Por operação" });
    const opRow = within(perOp).getAllByRole("row")[1];
    expect(opRow?.textContent).toContain("Adição");
    expect(opRow?.textContent).toContain("2");
    expect(opRow?.textContent).toContain("1,00 s");

    const slowest = screen.getByRole("table", { name: "Mais lentas" });
    const rows = within(slowest).getAllByRole("row").slice(1);
    expect(rows.map((r) => within(r).getAllByRole("cell")[2]?.textContent)).toEqual([
      "1,50 s",
      "0,50 s",
    ]);
    expect(rows[0]?.textContent).toContain("1 + 1");
  });

  it("results show the seed of slow problems", () => {
    playTwoAndFinish(storeWith(ONE_PLUS_ONE));
    const slowest = screen.getByRole("table", { name: "Mais lentas" });
    const firstRow = within(slowest).getAllByRole("row")[1];
    expect(firstRow?.textContent).toContain(String(deriveSeed(SEED, 0)));
  });

  it("finished session is saved", () => {
    const store = storeWith(ONE_PLUS_ONE);
    playTwoAndFinish(store);
    const history = loadHistory(store);
    expect(history).toHaveLength(1);
    expect(history[0]?.seed).toBe(SEED);
    expect(history[0]?.log.filter((a) => a.outcome === "correct")).toHaveLength(2);
  });

  it("configure returns to the config with the same settings", () => {
    playTwoAndFinish(storeWith(ONE_PLUS_ONE, 30));
    fireEvent.click(screen.getByRole("button", { name: "Configurar" }));
    expect(screen.getByRole<HTMLInputElement>("radio", { name: "30 s" }).checked).toBe(true);
    expect(screen.getByRole<HTMLInputElement>("checkbox", { name: "Divisão" }).checked).toBe(false);
  });

  it("play again starts a new session with the same settings", () => {
    playTwoAndFinish(storeWith(ONE_PLUS_ONE));
    fireEvent.click(screen.getByRole("button", { name: "Jogar de novo" }));
    expect(prompt()).toBe("1 + 1");
    expect(screen.getByTestId("score").textContent).toBe("0");
  });
});

describe("persistence", () => {
  it("settings are remembered", () => {
    const store = memoryStore();
    setup(store);
    fireEvent.click(screen.getByRole("radio", { name: "30 s" }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Divisão" }));
    start();
    fireEvent.keyDown(answerBox(), { key: "Escape" });
    document.body.innerHTML = "";

    setup(store);
    expect(screen.getByRole<HTMLInputElement>("radio", { name: "30 s" }).checked).toBe(true);
    expect(screen.getByRole<HTMLInputElement>("checkbox", { name: "Divisão" }).checked).toBe(true);
  });
});

describe("factoring mode", () => {
  function factoringStore(settings: FactoringSettings = DEFAULT_FACTORING): KeyValueStore {
    return memoryStore({
      [SETTINGS_KEY]: JSON.stringify({
        mode: "factoring",
        arithmetic: DEFAULT_ARITHMETIC,
        factoring: settings,
        durationS: 60,
      }),
    });
  }

  /** The i-th problem of the session seeded with SEED. */
  function nth(i: number, settings: FactoringSettings = DEFAULT_FACTORING) {
    return factoring.generate(deriveSeed(SEED, i), settings);
  }

  it("mode choice shows the factoring levels and hides the operations", () => {
    setup();
    expect(screen.getByRole<HTMLInputElement>("radio", { name: "Aritmética" }).checked).toBe(true);
    fireEvent.click(screen.getByRole("radio", { name: "Fatoração" }));
    expect(screen.getByRole<HTMLInputElement>("checkbox", { name: /^Nível 1/ }).checked).toBe(true);
    expect(screen.getByRole<HTMLInputElement>("checkbox", { name: /^Nível 6/ }).checked).toBe(
      false,
    );
    expect(screen.queryByRole("checkbox", { name: "Adição" })).toBeNull();
  });

  it("no level disables start", () => {
    setup();
    fireEvent.click(screen.getByRole("radio", { name: "Fatoração" }));
    fireEvent.click(screen.getByRole("checkbox", { name: /^Nível 1/ }));
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Começar" }).disabled).toBe(true);
    expect(screen.getByRole("alert").textContent).toMatch(/nível/);
  });

  it("shows the polynomial and accepts the factored answer without Enter", () => {
    setup(factoringStore());
    start();
    expect(prompt()).toBe(nth(0).prompt);
    type(nth(0).answer);
    expect(screen.getByTestId("score").textContent).toBe("1");
    expect(prompt()).toBe(nth(1).prompt);
  });

  it("Enter skips and shows the skipped problem with its answer", () => {
    setup(factoringStore());
    start();
    fireEvent.keyDown(answerBox(), { key: "Enter" });
    expect(prompt()).toBe(nth(1).prompt);
    expect(screen.getByTestId("score").textContent).toBe("0");
    const skipped = screen.getByTestId("skipped").textContent;
    expect(skipped).toContain(nth(0).prompt);
    expect(skipped).toContain(nth(0).answer);
  });

  it("Enter does nothing in arithmetic", () => {
    const store = storeWith(ONE_PLUS_ONE);
    setup(store);
    start();
    type("3");
    fireEvent.keyDown(answerBox(), { key: "Enter" });
    expect(answerBox().value).toBe("3");
    expect(screen.queryByTestId("skipped")).toBeNull();
    advance(120_000);
    expect(loadHistory(store)[0]?.log.map((a) => a.outcome)).toEqual(["timeout"]);
  });

  it("results list skipped problems with their answers and stats by type", () => {
    const store = factoringStore();
    setup(store);
    start();
    advance(2000);
    type(nth(0).answer);
    fireEvent.keyDown(answerBox(), { key: "Enter" });
    advance(60_000);

    const byType = screen.getByRole("table", { name: "Por tipo" });
    expect(within(byType).getAllByRole("row")[1]?.textContent).toContain("Quadrática mônica");

    const skipped = screen.getByRole("table", { name: "Puladas" });
    const row = within(skipped).getAllByRole("row")[1];
    expect(row?.textContent).toContain(nth(1).prompt);
    expect(row?.textContent).toContain(nth(1).answer);
  });

  it("finished factoring session is saved with its mode", () => {
    const store = factoringStore();
    setup(store);
    start();
    advance(60_000);
    expect(loadHistory(store)[0]?.mode).toBe("factoring");
    expect(loadHistory(store)[0]?.params).toEqual(DEFAULT_FACTORING);
  });

  it("factoring settings are remembered", () => {
    const store = memoryStore();
    setup(store);
    fireEvent.click(screen.getByRole("radio", { name: "Fatoração" }));
    fireEvent.click(screen.getByRole("checkbox", { name: /^Nível 2/ }));
    start();
    fireEvent.keyDown(answerBox(), { key: "Escape" });
    document.body.innerHTML = "";

    setup(store);
    expect(screen.getByRole<HTMLInputElement>("radio", { name: "Fatoração" }).checked).toBe(true);
    expect(screen.getByRole<HTMLInputElement>("checkbox", { name: /^Nível 2/ }).checked).toBe(true);
  });
});

describe("absolute value mode", () => {
  const pickMode = () => {
    fireEvent.click(screen.getByRole("radio", { name: "Valor absoluto" }));
  };

  it("absolute value mode without kinds disables start", () => {
    setup();
    pickMode();
    for (const box of screen.getAllByRole("checkbox")) fireEvent.click(box);
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Começar" }).disabled).toBe(true);
    expect(screen.getByRole("alert").textContent).toMatch(/tipo/);
  });

  it("absolute value kinds are saved and reloaded", () => {
    const store = setup();
    pickMode();
    fireEvent.click(screen.getByRole("checkbox", { name: /^Contagem/ }));
    cleanup();
    setup(store);
    expect(screen.getByRole<HTMLInputElement>("checkbox", { name: /^Contagem/ }).checked).toBe(
      false,
    );
    expect(screen.getByRole<HTMLInputElement>("checkbox", { name: /^Equação/ }).checked).toBe(true);
  });

  it("absolute value round scores the typed integer and Enter skips", () => {
    const only = { kinds: ["distance"] } as const;
    setup(
      memoryStore({
        [SETTINGS_KEY]: JSON.stringify({ mode: "absolute", absolute: only, durationS: 30 }),
      }),
    );
    const nth = (i: number) => absolute.generate(deriveSeed(SEED, i), only);
    start();
    expect(prompt()).toBe(nth(0).prompt);
    expect(answerBox().inputMode).toBe("numeric");
    type(nth(0).answer);
    expect(screen.getByTestId("score").textContent).toBe("1");
    fireEvent.keyDown(answerBox(), { key: "Enter" });
    expect(screen.getByTestId("skipped").textContent).toContain(nth(1).prompt);
  });
});

describe("division mode", () => {
  const ONLY_FLOOR: DivisionSettings = { kinds: ["floor"] };

  function divisionStore(settings: DivisionSettings = ONLY_FLOOR): KeyValueStore {
    return memoryStore({
      [SETTINGS_KEY]: JSON.stringify({
        mode: "division",
        arithmetic: DEFAULT_ARITHMETIC,
        division: settings,
        durationS: 30,
      }),
    });
  }

  function nth(i: number) {
    return division.generate(deriveSeed(SEED, i), ONLY_FLOOR);
  }

  it("division mode lists its kinds, all checked by default", () => {
    setup();
    fireEvent.click(screen.getByRole("radio", { name: "Divisão inteira" }));
    for (const name of [
      /^C\+\+: a \/ b/,
      /^C\+\+: a % b/,
      /^Piso/,
      /^Teto/,
      /^a mod b/,
      /^Desigualdades/,
    ]) {
      expect(screen.getByRole<HTMLInputElement>("checkbox", { name }).checked).toBe(true);
    }
  });

  it("division mode without kinds disables start", () => {
    setup();
    fireEvent.click(screen.getByRole("radio", { name: "Divisão inteira" }));
    for (const box of screen.getAllByRole("checkbox")) fireEvent.click(box);
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Começar" }).disabled).toBe(true);
    expect(screen.getByRole("alert").textContent).toMatch(/tipo/);
  });

  it("division mode accepts a negative answer typed with a hyphen", () => {
    setup(divisionStore());
    start();
    expect(prompt()).toBe(nth(0).prompt);
    type(nth(0).answer.replace("−", "-"));
    expect(screen.getByTestId("score").textContent).toBe("1");
  });

  it("Enter skips in division", () => {
    setup(divisionStore());
    start();
    fireEvent.keyDown(answerBox(), { key: "Enter" });
    expect(screen.getByTestId("skipped").textContent).toContain(nth(0).prompt);
    expect(prompt()).toBe(nth(1).prompt);
  });

  it("checking a kind again puts it back in menu order", () => {
    const store = memoryStore();
    setup(store);
    fireEvent.click(screen.getByRole("radio", { name: "Divisão inteira" }));
    fireEvent.click(screen.getByRole("checkbox", { name: /^C\+\+: a \/ b/ }));
    fireEvent.click(screen.getByRole("checkbox", { name: /^C\+\+: a \/ b/ }));
    start();
    expect(loadSettings(store).division.kinds).toEqual(DIVISION_KINDS);
  });

  it("division settings are remembered", () => {
    const store = memoryStore();
    setup(store);
    fireEvent.click(screen.getByRole("radio", { name: "Divisão inteira" }));
    fireEvent.click(screen.getByRole("checkbox", { name: /^Teto/ }));
    start();
    fireEvent.keyDown(answerBox(), { key: "Escape" });
    document.body.innerHTML = "";

    setup(store);
    expect(screen.getByRole<HTMLInputElement>("radio", { name: "Divisão inteira" }).checked).toBe(
      true,
    );
    expect(screen.getByRole<HTMLInputElement>("checkbox", { name: /^Teto/ }).checked).toBe(false);
    expect(screen.getByRole<HTMLInputElement>("checkbox", { name: /^Piso/ }).checked).toBe(true);
  });
});

describe("algebra mode", () => {
  const ONLY_EXPAND: AlgebraSettings = { kinds: ["expand"] };
  const store = () =>
    memoryStore({
      [SETTINGS_KEY]: JSON.stringify({ mode: "algebra", algebra: ONLY_EXPAND, durationS: 30 }),
    });
  const nth = (i: number) => algebra.generate(deriveSeed(SEED, i), ONLY_EXPAND);

  it("algebra mode lists its kinds", () => {
    setup();
    fireEvent.click(screen.getByRole("radio", { name: "Álgebra" }));
    for (const name of [/^Expandir/, /^Simplificar/, /^Completar o quadrado/, /^Dividir/]) {
      expect(screen.getByRole<HTMLInputElement>("checkbox", { name }).checked).toBe(true);
    }
  });

  it("algebra settings are remembered", () => {
    const saved = memoryStore();
    setup(saved);
    fireEvent.click(screen.getByRole("radio", { name: "Álgebra" }));
    fireEvent.click(screen.getByRole("checkbox", { name: /^Dividir/ }));
    start();
    expect(loadSettings(saved).algebra.kinds).toEqual(["expand", "simplify", "square"]);
  });

  it("algebra mode accepts the expanded answer and skips with Enter", () => {
    setup(store());
    start();
    expect(prompt()).toBe(nth(0).prompt);
    type(nth(0).answer);
    expect(screen.getByTestId("score").textContent).toBe("1");
    fireEvent.keyDown(answerBox(), { key: "Enter" });
    expect(screen.getByTestId("skipped").textContent).toContain(nth(1).answer);
  });
});

describe("review mode", () => {
  const FLOOR: DivisionSettings = { kinds: ["floor"] };
  const floor = (seed: number) => division.generate(seed, FLOOR);

  function skippedSession(problems: readonly Problem[]): SessionRecord {
    return {
      version: 1,
      mode: "division",
      finishedAt: 0,
      durationMs: 30_000,
      seed: 1,
      params: FLOOR,
      log: problems.map((problem) => ({
        problem,
        outcome: "skipped",
        timeMs: 1000,
        corrections: 0,
      })),
    };
  }

  function reviewStore(problems: readonly Problem[]): KeyValueStore {
    return memoryStore({
      [SETTINGS_KEY]: JSON.stringify({ mode: "review", durationS: 30 }),
      [HISTORY_KEY]: JSON.stringify([skippedSession(problems)]),
    });
  }

  it("review mode without history disables start and says there is nothing to review", () => {
    setup();
    fireEvent.click(screen.getByRole("radio", { name: "Revisar" }));
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Começar" }).disabled).toBe(true);
    expect(screen.getByRole("alert").textContent).toContain("Nada para revisar ainda");
  });

  it("review mode shows how many questions there are to review", () => {
    setup(reviewStore([floor(1), floor(2)]));
    expect(screen.getByTestId("review-count").textContent).toBe("2 questões para revisar");
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Começar" }).disabled).toBe(false);
  });

  it("review mode counts a single question in the singular", () => {
    setup(reviewStore([floor(1)]));
    expect(screen.getByTestId("review-count").textContent).toBe("1 questão para revisar");
  });

  it("review mode replays the skipped problem and accepts its answer", () => {
    setup(reviewStore([floor(1)]));
    start();
    expect(prompt()).toBe(floor(1).prompt);
    type(floor(1).answer);
    expect(screen.getByTestId("score").textContent).toBe("1");
  });

  it("review mode skips with Enter and saves a review session with the original skills", () => {
    const store = reviewStore([floor(1)]);
    setup(store);
    start();
    fireEvent.keyDown(answerBox(), { key: "Enter" });
    expect(screen.getByTestId("skipped").textContent).toContain(floor(1).prompt);
    advance(30_000);

    const saved = loadHistory(store).at(-1);
    expect(saved?.mode).toBe("review");
    expect(saved?.log[0]?.problem).toEqual(floor(1));
    expect(saved?.log[0]?.outcome).toBe("skipped");
  });

  it("play again with nothing left to review returns to the config", () => {
    // The skipped problem's session is the oldest of a full history, so
    // saving the review session drops it.
    const clean: SessionRecord = { ...skippedSession([]), log: [] };
    const history = [skippedSession([floor(1)]), ...Array.from({ length: 199 }, () => clean)];
    const store = memoryStore({
      [SETTINGS_KEY]: JSON.stringify({ mode: "review", durationS: 30 }),
      [HISTORY_KEY]: JSON.stringify(history),
    });
    setup(store);
    start();
    type(floor(1).answer);
    advance(30_000);
    fireEvent.click(screen.getByRole("button", { name: "Jogar de novo" }));
    expect(screen.getByRole("alert").textContent).toContain("Nada para revisar ainda");
  });

  it("review count includes the session just played", () => {
    const store = memoryStore({
      [SETTINGS_KEY]: JSON.stringify({ mode: "division", division: FLOOR, durationS: 30 }),
    });
    setup(store);
    start();
    fireEvent.keyDown(answerBox(), { key: "Enter" });
    advance(30_000);
    fireEvent.click(screen.getByRole("button", { name: "Configurar" }));
    fireEvent.click(screen.getByRole("radio", { name: "Revisar" }));
    expect(screen.getByTestId("review-count").textContent).toBe("1 questão para revisar");
  });
});

describe("estimation mode", () => {
  const ONLY_OVERFLOW: EstimationSettings = { kinds: ["overflow"] };
  const store = () =>
    memoryStore({
      [SETTINGS_KEY]: JSON.stringify({
        mode: "estimation",
        estimation: ONLY_OVERFLOW,
        durationS: 30,
      }),
    });
  const nth = (i: number) => estimation.generate(deriveSeed(SEED, i), ONLY_OVERFLOW);

  it("estimation mode lists its kinds", () => {
    setup();
    fireEvent.click(screen.getByRole("radio", { name: "Estimativa" }));
    for (const name of [/^Complexidade/, /^Ordem de grandeza/, /^Overflow/]) {
      expect(screen.getByRole<HTMLInputElement>("checkbox", { name }).checked).toBe(true);
    }
  });

  it("estimation settings are remembered", () => {
    const saved = memoryStore();
    setup(saved);
    fireEvent.click(screen.getByRole("radio", { name: "Estimativa" }));
    fireEvent.click(screen.getByRole("checkbox", { name: /^Overflow/ }));
    start();
    expect(loadSettings(saved).estimation.kinds).toEqual(["complexity", "magnitude"]);
  });

  it("estimation mode shows numbered options without an equals sign", () => {
    setup(store());
    start();
    expect(prompt()).toBe(nth(0).prompt);
    const options = within(screen.getByRole("list", { name: "Opções" })).getAllByRole("listitem");
    expect(options.map((o) => o.textContent)).toEqual(["1) int32", "2) int64", "3) nenhum"]);
    expect(screen.queryByText("=")).toBeNull();
    expect(answerBox().getAttribute("inputmode")).toBe("numeric");
  });

  it("estimation mode keeps a wrong digit, accepts the option number and counts the correction", () => {
    setup(store());
    start();
    const wrong = nth(0).answer === "1" ? "2" : "1";
    type(wrong);
    expect(answerBox().value).toBe(wrong);
    expect(screen.getByTestId("score").textContent).toBe("0");
    type("");
    type(nth(0).answer);
    expect(screen.getByTestId("score").textContent).toBe("1");
    advance(30_000);
    const slowest = screen.getByRole("table", { name: "Mais lentas" });
    const row = within(slowest).getAllByRole("row")[1];
    if (row === undefined) throw new Error("no answered row");
    const cells = within(row).getAllByRole("cell");
    expect(cells[1]?.textContent).toBe(answerText(nth(0)));
    expect(cells[3]?.textContent).toBe("1");
  });

  it("estimation mode skips with Enter and shows the option text", () => {
    setup(store());
    start();
    fireEvent.keyDown(answerBox(), { key: "Enter" });
    const first = nth(0);
    const skipped = screen.getByTestId("skipped").textContent;
    expect(skipped).toContain(first.prompt);
    expect(skipped).toContain(`${first.answer}) ${first.choices?.[Number(first.answer) - 1]}`);
  });
});

describe("sums mode", () => {
  const storeWithKinds = (sumsSettings: SumsSettings) =>
    memoryStore({
      [SETTINGS_KEY]: JSON.stringify({ mode: "sums", sums: sumsSettings, durationS: 30 }),
    });
  const nth = (settings: SumsSettings, i: number) => sums.generate(deriveSeed(SEED, i), settings);

  it("sums mode lists its kinds", () => {
    setup();
    fireEvent.click(screen.getByRole("radio", { name: "Somatórios" }));
    for (const name of [/^Somatório Σ/, /^Laços aninhados/]) {
      expect(screen.getByRole<HTMLInputElement>("checkbox", { name }).checked).toBe(true);
    }
  });

  it("sums settings are remembered", () => {
    const saved = memoryStore();
    setup(saved);
    fireEvent.click(screen.getByRole("radio", { name: "Somatórios" }));
    fireEvent.click(screen.getByRole("checkbox", { name: /^Laços aninhados/ }));
    start();
    expect(loadSettings(saved).sums.kinds).toEqual(["sum"]);
  });

  it("sums mode accepts an equivalent closed form and skips with Enter", () => {
    const onlySums: SumsSettings = { kinds: ["sum"] };
    setup(storeWithKinds(onlySums));
    start();
    expect(prompt()).toBe(nth(onlySums, 0).prompt);
    expect(screen.getByTestId("prompt").classList.contains("code")).toBe(false);
    type(`2(${nth(onlySums, 0).answer})/2`);
    expect(screen.getByTestId("score").textContent).toBe("1");
    fireEvent.keyDown(answerBox(), { key: "Enter" });
    expect(screen.getByTestId("skipped").textContent).toContain(nth(onlySums, 1).answer);
  });

  it("sums mode shows loop code on several lines", () => {
    const onlyLoops: SumsSettings = { kinds: ["loop"] };
    setup(storeWithKinds(onlyLoops));
    start();
    expect(prompt()).toBe(nth(onlyLoops, 0).prompt);
    expect(prompt()).toContain("\n");
    expect(screen.getByTestId("prompt").classList.contains("code")).toBe(true);
  });
});

describe("primes mode", () => {
  const storeWithLimit = (limit: PrimesSettings["limit"]) =>
    memoryStore({
      [SETTINGS_KEY]: JSON.stringify({ mode: "primes", primes: { limit }, durationS: 30 }),
    });
  const nth = (settings: PrimesSettings, i: number) =>
    primes.generate(deriveSeed(SEED, i), settings);

  it("primes mode offers the limits with 1000 chosen", () => {
    setup();
    fireEvent.click(screen.getByRole("radio", { name: "Primos" }));
    const group = screen.getByRole("radiogroup", { name: "Limite" });
    const radios = within(group).getAllByRole<HTMLInputElement>("radio");
    expect(radios.map((r) => r.value)).toEqual(["100", "1000", "10000", "100000"]);
    expect(within(group).getByRole<HTMLInputElement>("radio", { name: "1.000" }).checked).toBe(
      true,
    );
  });

  it("primes limit is remembered", () => {
    const saved = memoryStore();
    setup(saved);
    fireEvent.click(screen.getByRole("radio", { name: "Primos" }));
    const group = screen.getByRole("radiogroup", { name: "Limite" });
    fireEvent.click(within(group).getByRole("radio", { name: "100.000" }));
    start();
    expect(loadSettings(saved).primes).toEqual({ limit: 100_000 });
  });

  it("primes mode accepts the smallest factor with a numeric keyboard and skips with Enter", () => {
    const settings: PrimesSettings = { limit: 10_000 };
    setup(storeWithLimit(10_000));
    start();
    expect(answerBox().getAttribute("inputmode")).toBe("numeric");
    expect(prompt()).toBe(nth(settings, 0).prompt);
    type(nth(settings, 0).answer);
    expect(screen.getByTestId("score").textContent).toBe("1");
    fireEvent.keyDown(answerBox(), { key: "Enter" });
    expect(screen.getByTestId("skipped").textContent).toContain(
      `${nth(settings, 1).prompt} = ${nth(settings, 1).answer}`,
    );
  });
});

describe("home screen", () => {
  // 2026-11-26 12:00 UTC.
  const NOW = Date.UTC(2026, 10, 26, 12, 0, 0);
  const DAY = 86_400_000;
  const MIN = 60_000;

  /** Six wrong division answers yesterday: the daily plan has a block. */
  function trainedStore(extra: Record<string, string> = {}): KeyValueStore {
    const events = Array.from({ length: 6 }, (_, i) => [
      NOW - DAY,
      "calc",
      "division",
      "division.floor",
      0,
      1700,
      { seed: i + 40, i: i + 40 },
    ]);
    return memoryStore({ "popis.events.v1": JSON.stringify(events), ...extra });
  }

  function contest(id: string, startMs: number) {
    return {
      site: "codeforces",
      id,
      name: `Round ${id}`,
      url: `https://codeforces.com/contests/${id}`,
      startMs,
      durationMs: 2 * 60 * MIN,
    };
  }

  function snapshotFetch(body: unknown, status = 200): typeof fetch {
    return vi.fn<typeof fetch>(() =>
      Promise.resolve(new Response(JSON.stringify(body), { status })),
    );
  }

  const EMPTY = snapshotFetch({ generatedAt: NOW, contests: [], errors: [] });

  function home(store: KeyValueStore = memoryStore(), fetchData = EMPTY) {
    render(<App clock={clock} store={store} newSeed={() => SEED} fetchData={fetchData} />);
  }

  async function flush() {
    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });
  }

  function homeHeading() {
    return screen.queryByRole("heading", { level: 1, name: "Início" });
  }

  function enter() {
    fireEvent.keyDown(window, { key: "Enter" });
  }

  beforeEach(() => {
    clock = manualClock(NOW);
    history.replaceState(null, "", "/");
  });

  afterEach(() => {
    history.replaceState(null, "", "/");
  });

  it("app opens on the home screen", () => {
    home();
    expect(homeHeading()).toBeTruthy();
    expect(screen.getByRole("region", { name: "Próximo treino" })).toBeTruthy();
    expect(screen.getByRole("region", { name: "Resumo da semana" })).toBeTruthy();
    expect(screen.getByRole("region", { name: "Próximos contests" })).toBeTruthy();
    const tree = screen.getByRole("radiogroup", { name: "Treinos" });
    const checked = within(tree)
      .getAllByRole<HTMLInputElement>("radio")
      .filter((r) => r.checked);
    expect(checked).toHaveLength(0);
  });

  it("app with a reference hash opens the reference, not the home", () => {
    history.replaceState(null, "", "/#cpp/sort");
    Element.prototype.scrollIntoView = vi.fn();
    home();
    expect(homeHeading()).toBeNull();
    expect(screen.getByRole<HTMLInputElement>("radio", { name: "C++" }).checked).toBe(true);
  });

  it("enter on the home starts the first block of the daily plan", () => {
    home(trainedStore());
    enter();
    expect(homeHeading()).toBeNull();
    expect(screen.getByRole("heading", { level: 1, name: "Treino do dia" })).toBeTruthy();
    expect(screen.getByTestId("daily-progress").textContent).toMatch(/^Bloco 1 de \d+: /);
  });

  it("start button on the home starts the first block of the daily plan", () => {
    home(trainedStore());
    const card = screen.getByRole("region", { name: "Próximo treino" });
    fireEvent.click(within(card).getByRole("button", { name: "Começar" }));
    expect(homeHeading()).toBeNull();
    expect(screen.getByTestId("daily-progress").textContent).toMatch(/^Bloco 1 de \d+: /);
  });

  it("home after a daily session today suggests and starts the last mode", () => {
    const store = trainedStore({
      [SETTINGS_KEY]: JSON.stringify({
        mode: "arithmetic",
        arithmetic: ONE_PLUS_ONE,
        durationS: 120,
      }),
    });
    appendDailySession(store, {
      finishedAt: NOW - 30 * MIN,
      week: "2026-W48",
      mode: "interleaved",
      accuracy: 1,
      hitsPerMin: 10,
      itemsCompleted: 10,
    });
    home(store);
    const card = screen.getByRole("region", { name: "Próximo treino" });
    expect(within(card).getByText("✓ Treino do dia concluído")).toBeTruthy();
    expect(screen.getByTestId("home-next-reason").textContent).toBe(
      "Repita o último treino: Aritmética.",
    );
    expect(within(card).getByRole("button", { name: "Repetir Aritmética" })).toBeTruthy();
    expect(screen.getByTestId("home-next-duration").textContent).toBe("2 min");
    enter();
    expect(homeHeading()).toBeNull();
    expect(screen.queryByTestId("daily-progress")).toBeNull();
    expect(screen.getByTestId("round-exit-hint").textContent).toBe("Esc para sair");
    expect(prompt()).toBe("1 + 1");
  });

  it("enter typed in a field or with a modifier does not start", () => {
    home(trainedStore());
    fireEvent.keyDown(window, { key: "Enter", ctrlKey: true });
    const card = screen.getByRole("region", { name: "Próximo treino" });
    fireEvent.keyDown(within(card).getByRole("button", { name: "Começar" }), { key: "Enter" });
    expect(homeHeading()).toBeTruthy();
  });

  it("home next card shows title, one-line reason and duration", () => {
    home(trainedStore());
    const card = screen.getByRole("region", { name: "Próximo treino" });
    expect(within(card).getByRole("heading", { level: 2, name: "Próximo treino" })).toBeTruthy();
    const reason = screen.getByTestId("home-next-reason").textContent ?? "";
    expect(reason.length).toBeGreaterThan(0);
    expect(reason).not.toContain("\n");
    expect(screen.getByTestId("home-next-duration").textContent).toMatch(/^\d+ min$/);
  });

  it("home summary shows days, weakest skills and trend text", () => {
    home(trainedStore());
    expect(screen.getByTestId("home-days").textContent).toBe("1/7 dias");
    expect(screen.getByTestId("home-days-marks").getAttribute("aria-label")).toBe(
      "1 de 7 dias com treino",
    );
    const weakest = screen.getByTestId("home-weakest").textContent ?? "";
    expect(weakest).toMatch(/^Mais fracas: /);
    expect(weakest).not.toContain("poucos dados");
    expect(screen.getByTestId("home-trend").textContent).toBe(
      "Sem dados para comparar com a semana anterior",
    );
  });

  it("home lists running contests and the next five upcoming", async () => {
    const contests = [
      contest("running", NOW - 30 * MIN),
      ...Array.from({ length: 7 }, (_, i) => contest(`u${String(i)}`, NOW + (i + 1) * DAY)),
    ];
    home(memoryStore(), snapshotFetch({ generatedAt: NOW, contests, errors: [] }));
    await flush();
    const items = screen.getAllByTestId("home-contest");
    expect(items).toHaveLength(6);
    expect(items[0]?.tagName).toBe("A");
    expect(items[0]?.textContent).toContain("Codeforces");
    expect(items[0]?.textContent).toContain("Round running");
    expect(items[0]?.textContent).toContain("em andamento");
    expect(items[1]?.textContent).toContain("Round u0");
    expect(items[1]?.querySelector(".when")?.textContent).toMatch(/\d{2}\/\d{2} \d{2}:\d{2}$/);
    expect(items[1]?.querySelector(".left")?.textContent).toMatch(/^começa em /);
    expect(items[1]?.textContent).not.toContain(" · ");
    expect(items[5]?.textContent).toContain("Round u4");
  });

  it("home contests link opens the agenda", async () => {
    home();
    await flush();
    fireEvent.click(screen.getByRole("button", { name: "Ver agenda" }));
    expect(homeHeading()).toBeNull();
    expect(screen.getByRole<HTMLInputElement>("radio", { name: "Contests" }).checked).toBe(true);
  });

  it("home contests without data shows a short message", async () => {
    home(memoryStore(), snapshotFetch("missing", 404));
    await flush();
    expect(screen.getByText("Agenda indisponível agora.")).toBeTruthy();
  });

  it("home contests with no contests says so", async () => {
    home();
    await flush();
    expect(screen.getByText("Nenhum contest nos próximos dias.")).toBeTruthy();
  });

  it("brand link returns to the home from a drill", () => {
    home();
    fireEvent.click(screen.getByRole("radio", { name: "Aritmética" }));
    expect(homeHeading()).toBeNull();
    fireEvent.click(screen.getByRole("link", { name: "popis" }));
    expect(homeHeading()).toBeTruthy();
  });
});

describe("T87 AC-2 & AC-6: Digitação group tabs in App", () => {
  it("switches between Texto, Código and Pontos fracos by click and keyboard arrows while preserving focus, and hides tabs on page 2", () => {
    setup();
    fireEvent.click(screen.getByRole("radio", { name: "Texto" }));

    const activeLabel = () => {
      const nav = screen.getByRole("navigation", { name: "Digitação" });
      const active = nav.querySelector('button[aria-pressed="true"]');
      return active?.textContent ?? null;
    };

    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Digitação");
    expect(activeLabel()).toBe("Texto");

    fireEvent.click(
      within(screen.getByRole("navigation", { name: "Digitação" })).getByRole("button", {
        name: "Código",
      }),
    );
    expect(activeLabel()).toBe("Código");
    expect(screen.getByRole<HTMLInputElement>("radio", { name: "Código" }).checked).toBe(true);

    const codeTab = within(screen.getByRole("navigation", { name: "Digitação" })).getByRole(
      "button",
      { name: "Código" },
    );
    codeTab.focus();
    fireEvent.keyDown(codeTab, { key: "ArrowRight" });
    expect(activeLabel()).toBe("Pontos fracos");
    expect(screen.getByRole<HTMLInputElement>("radio", { name: "Pontos fracos" }).checked).toBe(
      true,
    );
    expect(document.activeElement).toBe(
      within(screen.getByRole("navigation", { name: "Digitação" })).getByRole("button", {
        name: "Pontos fracos",
      }),
    );

    fireEvent.keyDown(document.activeElement as HTMLElement, { key: "Home" });
    expect(activeLabel()).toBe("Texto");
    expect(document.activeElement).toBe(
      within(screen.getByRole("navigation", { name: "Digitação" })).getByRole("button", {
        name: "Texto",
      }),
    );

    fireEvent.click(screen.getByRole("button", { name: "Começar" }));
    expect(screen.queryByRole("navigation", { name: "Digitação" })).toBeNull();
    expect(screen.queryByRole("radiogroup", { name: "Treinos" })).toBeNull();
  });
});

describe("T90 AC-1 & AC-5: Vim, GDB, Shell and Regex group tabs and two-page flow in App", () => {
  it("switches Vim tabs with click and arrows while preserving focus and hiding tabs/tree on page 2", () => {
    setup();
    fireEvent.click(screen.getByRole("radio", { name: "Aprender" }));

    const activeLabel = () =>
      screen.getByRole("navigation", { name: "Vim" }).querySelector('button[aria-pressed="true"]')
        ?.textContent ?? null;

    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Vim");
    expect(activeLabel()).toBe("Aprender");

    const motionBtn = within(screen.getByRole("navigation", { name: "Vim" })).getByRole("button", {
      name: "Movimento",
    });
    motionBtn.focus();
    fireEvent.click(motionBtn);
    expect(activeLabel()).toBe("Movimento");
    expect(screen.getByRole<HTMLInputElement>("radio", { name: "Movimento" }).checked).toBe(true);
    expect(screen.getByRole("region", { name: "Configuração" })).toBeTruthy();

    fireEvent.keyDown(document.activeElement as HTMLElement, { key: "ArrowRight" });
    expect(activeLabel()).toBe("Edição");
    expect(screen.getByRole<HTMLInputElement>("radio", { name: "Edição" }).checked).toBe(true);
    expect(document.activeElement).toBe(
      within(screen.getByRole("navigation", { name: "Vim" })).getByRole("button", {
        name: "Edição",
      }),
    );

    fireEvent.keyDown(document.body, { key: "Enter" });
    expect(screen.queryByRole("navigation", { name: "Vim" })).toBeNull();
    expect(screen.queryByRole("radiogroup", { name: "Treinos" })).toBeNull();
    const box = screen.getByRole("textbox", { name: "Teclas do Vim" });
    fireEvent.change(box, { target: { value: ":q" } });
    fireEvent.keyDown(box, { key: "Enter" });
    expect(screen.getByRole("navigation", { name: "Vim" })).toBeTruthy();
    expect(screen.getByRole("radiogroup", { name: "Treinos" })).toBeTruthy();
  });

  it("opens GDB, Shell and Regex config pages, switches group tabs, starts page 2 and returns with Esc", () => {
    setup();

    for (const [radioName, groupTitle, tabNames, areaRoleName] of [
      ["Comandos", "GDB", ["Aprender", "Comandos", "Saída", "Sessão"], "Comando gdb"],
      ["Saída", "GDB", ["Aprender", "Comandos", "Saída", "Sessão"], "Saída do gdb"],
      ["Comandos (Shell)", "Shell", ["Aprender", "Comandos"], "Comando bash"],
      ["Prática", "Regex", ["Aprender", "Prática"], null],
    ] as const) {
      fireEvent.click(screen.getByRole("radio", { name: radioName }));
      expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(groupTitle);
      const nav = screen.getByRole("navigation", { name: groupTitle });
      expect(
        within(nav)
          .getAllByRole("button")
          .map((b) => b.textContent),
      ).toEqual([...tabNames]);
      expect(screen.getByRole("region", { name: "Configuração" })).toBeTruthy();

      fireEvent.click(screen.getByRole("button", { name: "Começar" }));
      expect(screen.queryByRole("navigation", { name: groupTitle })).toBeNull();
      expect(screen.queryByRole("radiogroup", { name: "Treinos" })).toBeNull();

      if (areaRoleName !== null) {
        const input = screen.getByRole("textbox", { name: areaRoleName });
        fireEvent.keyDown(input, { key: "Escape" });
      } else {
        fireEvent.keyDown(window, { key: "Escape" });
      }
      expect(screen.getByRole("region", { name: "Configuração" })).toBeTruthy();
      expect(screen.getByRole("radiogroup", { name: "Treinos" })).toBeTruthy();
    }

    fireEvent.click(screen.getByRole("radio", { name: "Comandos" }));
    fireEvent.click(
      within(screen.getByRole("navigation", { name: "GDB" })).getByRole("button", {
        name: "Saída",
      }),
    );
    expect(screen.getByRole<HTMLInputElement>("radio", { name: "Saída" }).checked).toBe(true);
    fireEvent.click(
      within(screen.getByRole("navigation", { name: "GDB" })).getByRole("button", {
        name: "Aprender",
      }),
    );
    expect(screen.getByRole("region", { name: "Trilha" })).toBeTruthy();
    fireEvent.click(
      within(screen.getByRole("navigation", { name: "GDB" })).getByRole("button", {
        name: "Comandos",
      }),
    );
    expect(screen.getByRole<HTMLInputElement>("radio", { name: "Comandos" }).checked).toBe(true);

    fireEvent.click(screen.getByRole("radio", { name: "Comandos (Shell)" }));
    fireEvent.click(
      within(screen.getByRole("navigation", { name: "Shell" })).getByRole("button", {
        name: "Aprender",
      }),
    );
    expect(screen.getByRole("region", { name: "Trilha" })).toBeTruthy();
    fireEvent.click(
      within(screen.getByRole("navigation", { name: "Shell" })).getByRole("button", {
        name: "Comandos",
      }),
    );
    expect(screen.getByRole<HTMLInputElement>("radio", { name: "Comandos (Shell)" }).checked).toBe(
      true,
    );

    fireEvent.click(screen.getByRole("radio", { name: "Prática" }));
    fireEvent.click(
      within(screen.getByRole("navigation", { name: "Regex" })).getByRole("button", {
        name: "Aprender",
      }),
    );
    expect(screen.getByRole("region", { name: "Trilha" })).toBeTruthy();
    fireEvent.click(
      within(screen.getByRole("navigation", { name: "Regex" })).getByRole("button", {
        name: "Prática",
      }),
    );
    expect(screen.getByRole<HTMLInputElement>("radio", { name: "Prática" }).checked).toBe(true);
  });
});

describe("T94 AC-5..AC-9: Todos in App", () => {
  const T94_NOW = Date.UTC(2026, 10, 26, 12, 0, 0);
  const T94_DAY = 86_400_000;

  it("toggling Todos on/off preserves manual config, disables autoLevel, and prevents Elo from changing config (AC-5, AC-6, AC-8)", () => {
    const store = memoryStore();
    saveSettings(store, {
      ...DEFAULT_SETTINGS,
      mode: "arithmetic",
      arithmetic: ONE_PLUS_ONE,
      durationS: 30,
    });
    saveAdaptiveSettings(store, {
      ...DEFAULT_ADAPTIVE_SETTINGS,
      autoLevel: { ...DEFAULT_ADAPTIVE_SETTINGS.autoLevel, arithmetic: true },
    });
    clock = manualClock(T94_NOW);
    setup(store);

    const todosSwitch = screen.getByRole<HTMLInputElement>("checkbox", { name: "Todos" });
    expect(todosSwitch.checked).toBe(false);
    fireEvent.click(todosSwitch);

    expect(loadSettings(store).all.arithmetic).toBe(true);
    expect(loadSettings(store).arithmetic).toEqual(ONE_PLUS_ONE);

    const autoSwitch = screen.getByRole<HTMLInputElement>("checkbox", { name: "Nível automático" });
    expect(autoSwitch.checked).toBe(false);
    expect(autoSwitch.disabled).toBe(true);

    // Start and complete a round in Todos with a skipped question to also create a review card.
    start();
    const expectedFirst = arithmetic.generate(deriveSeed(SEED, 0), ALL_ARITHMETIC);
    expect(prompt()).toBe(expectedFirst.prompt);
    fireEvent.keyDown(answerBox(), { key: "Enter", ctrlKey: true });
    const expectedSecond = arithmetic.generate(deriveSeed(SEED, 1), ALL_ARITHMETIC);
    type(expectedSecond.answer);
    advance(31_000);

    // Records history, events, and review cards; Elo does not overwrite arithmetic or turn off Todos.
    expect(loadHistory(store)).toHaveLength(1);
    expect(loadHistory(store)[0]?.params).toEqual(ALL_ARITHMETIC);
    expect(loadAllEvents(store).length).toBeGreaterThanOrEqual(2);
    expect(loadReviewCards(store).length).toBeGreaterThanOrEqual(1);
    expect(loadSettings(store).all.arithmetic).toBe(true);
    expect(loadSettings(store).arithmetic).toEqual(ONE_PLUS_ONE);

    // Returning to config and turning Todos off restores the saved manual config.
    fireEvent.click(screen.getByRole("button", { name: "Configurar" }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Todos" }));
    expect(loadSettings(store).all.arithmetic).toBe(false);
    expect(
      screen.getByRole<HTMLInputElement>("spinbutton", { name: "Adição e subtração: A mínimo" })
        .value,
    ).toBe("1");
  });

  it("Todos shares history with an identical manual configuration regardless of operation selection order (AC-7)", () => {
    const store = memoryStore();
    const p = arithmetic.generate(1, ALL_ARITHMETIC);
    appendSession(store, {
      version: 1,
      mode: "arithmetic",
      finishedAt: T94_NOW - T94_DAY,
      durationMs: 120_000,
      seed: 1,
      params: ALL_ARITHMETIC,
      log: Array.from({ length: 14 }, () => ({
        problem: p,
        outcome: "correct" as const,
        timeMs: 1000,
        corrections: 0,
      })),
    });
    // Also add a session with default 2-op config that should NOT mix with Todos.
    appendSession(store, {
      version: 1,
      mode: "arithmetic",
      finishedAt: T94_NOW - 2 * T94_DAY,
      durationMs: 120_000,
      seed: 2,
      params: DEFAULT_ARITHMETIC,
      log: Array.from({ length: 88 }, () => ({
        problem: p,
        outcome: "correct" as const,
        timeMs: 1000,
        corrections: 0,
      })),
    });
    clock = manualClock(T94_NOW);
    setup(store);

    // Default 2-op config sees 88, not 14.
    expect(screen.getByTestId("mode-history").textContent).toContain("88");
    expect(screen.getByTestId("mode-history").textContent).not.toContain("14");

    // Enabling Todos sees 14, not 88.
    fireEvent.click(screen.getByRole("checkbox", { name: "Todos" }));
    expect(screen.getByTestId("mode-history").textContent).toContain("14");
    expect(screen.getByTestId("mode-history").textContent).not.toContain("88");

    // Disabling Todos and selecting the 4 operations manually (div before sub) shares the 14-score history!
    fireEvent.click(screen.getByRole("checkbox", { name: "Todos" }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Divisão" }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Subtração" }));
    expect(loadSettings(store).arithmetic.operations).toEqual(["add", "sub", "mul", "div"]);
    expect(screen.getByTestId("mode-history").textContent).toContain("14");
    expect(screen.getByTestId("mode-history").textContent).not.toContain("88");
  });

  it("opening a Daily block with a specific level turns off Todos for vim-motion, arithmetic, estimation and sums (AC-9)", () => {
    // Part 1: starter plan covers arithmetic (L2), estimation (L1), vim-motion (L2).
    const store1 = memoryStore();
    saveSettings(store1, {
      ...DEFAULT_SETTINGS,
      all: { arithmetic: true, factoring: true, estimation: true, sums: true },
    });
    saveVimSettings(store1, { level: "all", durationS: 60 });
    clock = manualClock(T94_NOW);
    render(<App clock={clock} store={store1} newSeed={() => SEED} />);

    fireEvent.click(screen.getByRole("radio", { name: "Treino do dia" }));
    let openButtons = screen.getAllByRole("button", { name: "Abrir treino" });
    fireEvent.click(openButtons[0]!); // Aritmética level 2
    expect(loadSettings(store1).all.arithmetic).toBe(false);
    expect(loadSettings(store1).arithmetic).toEqual(
      arithmeticForLevel(2, DEFAULT_SETTINGS.arithmetic),
    );

    fireEvent.click(screen.getByRole("radio", { name: "Treino do dia" }));
    openButtons = screen.getAllByRole("button", { name: "Abrir treino" });
    fireEvent.click(openButtons[1]!); // Estimativa level 1
    expect(loadSettings(store1).all.estimation).toBe(false);
    expect(loadSettings(store1).estimation).toEqual(estimationForLevel(1));

    fireEvent.click(screen.getByRole("radio", { name: "Treino do dia" }));
    openButtons = screen.getAllByRole("button", { name: "Abrir treino" });
    fireEvent.click(openButtons[2]!); // Vim: Movimento level 2
    expect(loadVimSettings(store1).level).toBe(2);

    // Part 2: sums block from recent wrong sums events turns off all.sums and sets sums level.
    cleanup();
    const sumEvents = Array.from({ length: 6 }, (_, i) => [
      T94_NOW - T94_DAY,
      "calc",
      "sums",
      "sums.sum",
      0,
      2000,
      { seed: i + 1, i },
    ]);
    const store2 = memoryStore({ "popis.events.v1": JSON.stringify(sumEvents) });
    saveSettings(store2, {
      ...DEFAULT_SETTINGS,
      all: { arithmetic: true, factoring: true, estimation: true, sums: true },
    });
    render(<App clock={clock} store={store2} newSeed={() => SEED} />);
    fireEvent.click(screen.getByRole("radio", { name: "Treino do dia" }));
    const sumsBlock = screen.getByTestId("daily-blocks").querySelector("li")!;
    const blockLevel = Number(/Nível (\d+)/.exec(sumsBlock.textContent ?? "")![1]);
    fireEvent.click(within(sumsBlock as HTMLElement).getByRole("button", { name: "Abrir treino" }));
    expect(loadSettings(store2).all.sums).toBe(false);
    expect(loadSettings(store2).sums).toEqual(sumsForLevel(blockLevel));
  });
});

describe("T96 AC-1 & AC-2: Maratona group tabs and two-page flow in App", () => {
  it("Maratona tabs switch between the five pages and keep the tree in sync", () => {
    setup();
    const pages = [
      ["Ler o erro", "Ler o erro"],
      ["Caça ao WA", "Caça ao WA"],
      ["STL", "STL"],
      ["Placar", "Placar"],
      ["Guia", "Guia"],
    ] as const;
    fireEvent.click(screen.getByRole("radio", { name: "Ler o erro" }));
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Maratona");

    for (const [tab, treeItem] of pages) {
      const nav = screen.getByRole("navigation", { name: "Maratona" });
      fireEvent.click(within(nav).getByRole("button", { name: tab }));
      expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Maratona");
      expect(
        screen
          .getByRole("navigation", { name: "Maratona" })
          .querySelector('button[aria-pressed="true"]')?.textContent,
      ).toBe(tab);
      expect(screen.getByRole<HTMLInputElement>("radio", { name: treeItem }).checked).toBe(true);
    }
  });

  it("the four Maratona drills hide the tree on page 2 and bring it back on Esc", () => {
    setup();
    for (const item of ["Ler o erro", "Caça ao WA", "STL", "Placar"]) {
      fireEvent.click(screen.getByRole("radio", { name: item }));
      expect(screen.getByRole("region", { name: "Configuração" })).toBeTruthy();
      fireEvent.click(screen.getByRole("button", { name: "Começar" }));
      expect(screen.queryByRole("radiogroup", { name: "Treinos" })).toBeNull();
      expect(screen.queryByRole("navigation", { name: "Maratona" })).toBeNull();
      fireEvent.keyDown(window, { key: "Escape" });
      expect(screen.getByRole("region", { name: "Configuração" })).toBeTruthy();
      expect(screen.getByRole("radiogroup", { name: "Treinos" })).toBeTruthy();
    }
  });
});

describe("home typing path suggestion (T118)", () => {
  it("starting the path suggestion opens Aprender", () => {
    const store = memoryStore();
    saveTypingLearn(store, {
      layout: "abnt2",
      passed: { abnt2: curriculum("abnt2")[0]!.lessons.map((l) => l.id), us: [] },
    });
    render(<App clock={clock} store={store} newSeed={() => SEED} />);
    fireEvent.click(screen.getByRole("button", { name: "Começar" }));
    expect(screen.getByRole("region", { name: "Trilha" })).toBeTruthy();
  });
});
