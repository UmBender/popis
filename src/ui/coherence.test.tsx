// @vitest-environment jsdom
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { manualClock, type ManualClock } from "../core/clock";
import { DEFAULT_ARITHMETIC, type ArithmeticSettings } from "../gen/arithmetic";
import {
  HISTORY_KEY,
  memoryStore,
  SETTINGS_KEY,
  type KeyValueStore,
  type SessionRecord,
} from "../storage/history";
import { VIM_SETTINGS_KEY } from "../storage/vim";
import { App } from "./App";
import { Field, OptionGroup, StartButton } from "./common/Form";
import { leaveHome } from "./testing/leaveHome";
import { folderOf, ITEMS } from "./shell/sections";

// T19: UI coherence across every training screen.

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
  let seed = 10;
  const newSeed = vi.fn(() => {
    seed += 1;
    return seed;
  });
  const view = render(<App clock={clock} store={store} newSeed={newSeed} narrow={narrow} />);
  leaveHome(store);
  return { store, view, newSeed };
}

function advance(ms: number) {
  act(() => {
    clock.advance(ms);
    vi.advanceTimersByTime(ms);
  });
}

const radio = (name: string) => screen.getByRole<HTMLInputElement>("radio", { name });

function typeInto(box: HTMLElement, text: string) {
  fireEvent.change(box, { target: { value: text } });
}

describe("T19 AC-1: uniform training keys", () => {
  it("training keys are uniform across screens", () => {
    const { newSeed } = setup();

    // Calculation (Fatoração)
    fireEvent.click(radio("Fatoração"));
    fireEvent.click(screen.getByRole("button", { name: "Começar" }));
    const answerBox = screen.getByRole("textbox", { name: "Resposta" });
    const firstPrompt = screen.getByTestId("prompt").textContent;
    fireEvent.keyDown(answerBox, { key: "Enter", ctrlKey: true });
    expect(screen.getByTestId("skipped")).toBeTruthy();
    expect(screen.getByTestId("prompt").textContent).not.toBe(firstPrompt);

    const seedsBeforeRestart = newSeed.mock.calls.length;
    fireEvent.keyDown(answerBox, { key: "Enter", ctrlKey: true, shiftKey: true });
    expect(newSeed.mock.calls.length).toBeGreaterThan(seedsBeforeRestart);
    expect(screen.queryByTestId("skipped")).toBeNull();

    fireEvent.keyDown(screen.getByRole("textbox", { name: "Resposta" }), { key: "Escape" });
    expect(screen.getByRole("button", { name: "Começar" })).toBeTruthy();

    // Code typing (Código)
    fireEvent.click(radio("Código"));
    fireEvent.click(screen.getByRole("button", { name: "Começar" }));
    const codeBox = screen.getByRole("textbox", { name: "Código digitado" });
    typeInto(codeBox, "a");
    expect(screen.queryByRole("radiogroup", { name: "Treinos" })).toBeNull();

    const codeSeeds1 = newSeed.mock.calls.length;
    fireEvent.keyDown(codeBox, { key: "Enter", ctrlKey: true });
    expect(newSeed.mock.calls.length).toBeGreaterThan(codeSeeds1);

    typeInto(codeBox, "a");
    const codeSeeds2 = newSeed.mock.calls.length;
    fireEvent.keyDown(codeBox, { key: "Enter", ctrlKey: true, shiftKey: true });
    expect(newSeed.mock.calls.length).toBeGreaterThan(codeSeeds2);

    typeInto(codeBox, "a");
    expect(screen.queryByRole("radiogroup", { name: "Treinos" })).toBeNull();
    fireEvent.keyDown(codeBox, { key: "Escape" });
    expect(screen.getByRole("radiogroup", { name: "Treinos" })).toBeTruthy();

    // Text typing (Texto)
    fireEvent.click(radio("Texto"));
    fireEvent.click(screen.getByRole("button", { name: "Começar" }));
    const textBox = screen.getByRole("textbox", { name: "Texto digitado" });
    typeInto(textBox, "a");
    expect(screen.queryByRole("radiogroup", { name: "Treinos" })).toBeNull();

    const textSeeds1 = newSeed.mock.calls.length;
    fireEvent.keyDown(textBox, { key: "Enter", ctrlKey: true });
    expect(newSeed.mock.calls.length).toBeGreaterThan(textSeeds1);

    typeInto(textBox, "a");
    const textSeeds2 = newSeed.mock.calls.length;
    fireEvent.keyDown(textBox, { key: "Enter", ctrlKey: true, shiftKey: true });
    expect(newSeed.mock.calls.length).toBeGreaterThan(textSeeds2);

    typeInto(textBox, "a");
    expect(screen.queryByRole("radiogroup", { name: "Treinos" })).toBeNull();
    fireEvent.keyDown(textBox, { key: "Escape" });
    expect(screen.getByRole("radiogroup", { name: "Treinos" })).toBeTruthy();
  });

  it("vim drills exit with :q and keep Esc for vim", () => {
    const { newSeed } = setup();

    // Vim Motion
    fireEvent.click(radio("Movimento"));
    fireEvent.click(screen.getByRole("button", { name: "Começar" }));
    const motionBox = screen.getByRole("textbox", { name: "Teclas do Vim" });
    typeInto(motionBox, "l");
    expect(screen.queryByRole("radiogroup", { name: "Treinos" })).toBeNull();

    // Esc stays in Vim (does not exit the round)
    fireEvent.keyDown(motionBox, { key: "Escape" });
    expect(screen.queryByRole("radiogroup", { name: "Treinos" })).toBeNull();

    // Ctrl+Enter skips, Ctrl+Shift+Enter restarts with a new seed
    const idxBefore = screen.getByTestId("vim-code").getAttribute("data-target-index");
    fireEvent.keyDown(motionBox, { key: "Enter", ctrlKey: true });
    expect(screen.getByTestId("vim-code").getAttribute("data-target-index")).not.toBe(idxBefore);

    const motionSeeds = newSeed.mock.calls.length;
    fireEvent.keyDown(motionBox, { key: "Enter", ctrlKey: true, shiftKey: true });
    expect(newSeed.mock.calls.length).toBeGreaterThan(motionSeeds);

    // :q + Enter exits the round
    typeInto(motionBox, "l");
    expect(screen.queryByRole("radiogroup", { name: "Treinos" })).toBeNull();
    typeInto(motionBox, ":q");
    expect(screen.getByTestId("vim-status").textContent).toContain(":q");
    fireEvent.keyDown(motionBox, { key: "Enter" });
    expect(screen.getByRole("radiogroup", { name: "Treinos" })).toBeTruthy();

    // Vim Edit
    fireEvent.click(radio("Edição"));
    fireEvent.click(screen.getByRole("button", { name: "Começar" }));
    const editBox = screen.getByRole("textbox", { name: "Teclas do Vim" });
    typeInto(editBox, "l");
    expect(screen.queryByRole("radiogroup", { name: "Treinos" })).toBeNull();

    fireEvent.keyDown(editBox, { key: "Escape" });
    expect(screen.queryByRole("radiogroup", { name: "Treinos" })).toBeNull();

    const editSeeds = newSeed.mock.calls.length;
    fireEvent.keyDown(editBox, { key: "Enter", ctrlKey: true, shiftKey: true });
    expect(newSeed.mock.calls.length).toBeGreaterThan(editSeeds);

    typeInto(editBox, "l");
    expect(screen.queryByRole("radiogroup", { name: "Treinos" })).toBeNull();
    typeInto(editBox, ":q");
    fireEvent.keyDown(editBox, { key: "Enter" });
    expect(screen.getByRole("radiogroup", { name: "Treinos" })).toBeTruthy();

    // Vim Learn
    fireEvent.click(radio("Aprender"));
    const firstLesson = within(screen.getByRole("region", { name: "Trilha" })).getAllByRole(
      "button",
    )[0] as HTMLElement;
    fireEvent.click(firstLesson);
    fireEvent.click(screen.getByRole("button", { name: "Pular para Praticar" }));
    const learnBox = screen.getByRole("textbox", { name: "Teclas do Vim" });
    typeInto(learnBox, ":q");
    fireEvent.keyDown(learnBox, { key: "Enter" });
    expect(screen.queryByTestId("learn-explanation")).toBeNull();
  });

  it("round exit hint replaces status bar and help dialog", () => {
    setup();
    for (const label of ["Código", "Texto", "Movimento", "Edição"]) {
      fireEvent.click(radio(label));
      expect(document.querySelector(".hint")).toBeNull();
    }

    fireEvent.click(radio("Aritmética"));
    fireEvent.click(screen.getByRole("button", { name: "Começar" }));
    expect(screen.queryByTestId("shell-status")).toBeNull();
    expect(screen.getByTestId("round-exit-hint").textContent?.replace(/\s+/g, " ").trim()).toBe(
      "Esc para sair",
    );
    fireEvent.keyDown(screen.getByRole("textbox", { name: "Resposta" }), { key: "Escape" });
    expect(screen.queryByTestId("round-exit-hint")).toBeNull();

    fireEvent.click(radio("Movimento"));
    fireEvent.click(screen.getByRole("button", { name: "Começar" }));
    typeInto(screen.getByRole("textbox", { name: "Teclas do Vim" }), "l");
    expect(screen.queryByTestId("shell-status")).toBeNull();
    expect(screen.getByTestId("round-exit-hint").textContent?.replace(/\s+/g, " ").trim()).toBe(
      ":q para sair",
    );
    typeInto(screen.getByRole("textbox", { name: "Teclas do Vim" }), ":q");
    fireEvent.keyDown(screen.getByRole("textbox", { name: "Teclas do Vim" }), { key: "Enter" });
    expect(screen.queryByTestId("round-exit-hint")).toBeNull();

    fireEvent.keyDown(document.body, { key: "?" });
    expect(screen.queryByRole("dialog", { name: "Atalhos" })).toBeNull();
  });
});

describe("T19 AC-2: unique h1 titles", () => {
  const GROUP_TITLE_BY_ITEM: Readonly<Record<string, string>> = {
    typing: "Digitação",
    text: "Digitação",
    "typing-weak": "Digitação",
    notebook: "Digitação",
    "typing-learn": "Digitação",
    "vim-learn": "Vim",
    "vim-motion": "Vim",
    "vim-edit": "Vim",
    "gdb-learn": "GDB",
    "gdb-commands": "GDB",
    "gdb-output": "GDB",
    "gdb-session": "GDB",
    "shell-learn": "Shell",
    "shell-commands": "Shell",
    "regex-learn": "Regex",
    "regex-practice": "Regex",
    "ref-cpp": "Referência",
    "ref-py": "Referência",
    "ref-kactl": "Referência",
    "ref-lib": "Referência",
    "compile-read": "Maratona",
    "wa-hunt": "Maratona",
    stl: "Maratona",
    icpc: "Maratona",
    guide: "Maratona",
  };

  it("every tree item renders a unique h1 matching its label (or group title + active tab for grouped items)", () => {
    setup();
    const seen = new Set<string>();
    for (const item of ITEMS) {
      fireEvent.click(radio(item.ariaLabel ?? item.label));
      const h1 = screen.getByRole("heading", { level: 1 });
      const groupTitle = GROUP_TITLE_BY_ITEM[item.id];
      if (groupTitle !== undefined) {
        expect(h1.textContent).toBe(groupTitle);
        const nav = screen.getByRole("navigation", { name: groupTitle });
        const activeTab = nav.querySelector('button[aria-pressed="true"]');
        expect(activeTab?.textContent).toBe(item.label);
        seen.add(`${folderOf(item.id).id}/${activeTab?.textContent ?? ""}`);
      } else {
        expect(h1.textContent).toBe(item.label);
        seen.add(`${folderOf(item.id).id}/${h1.textContent ?? ""}`);
      }
    }
    expect(seen.size).toBe(ITEMS.length);
  });
});

describe("T19 AC-3: shared RoundBar", () => {
  it("every training screen renders time or progress and score in RoundBar", () => {
    setup();

    fireEvent.click(screen.getByRole("button", { name: "Começar" }));
    expect(screen.getByTestId("round-bar").textContent).toContain("tempo");
    expect(screen.getByTestId("round-bar").textContent).toContain("acertos");
    fireEvent.keyDown(screen.getByRole("textbox", { name: "Resposta" }), { key: "Escape" });

    fireEvent.click(radio("Código"));
    fireEvent.click(screen.getByRole("button", { name: "Começar" }));
    expect(screen.getByTestId("round-bar").textContent).toContain("tempo");
    fireEvent.keyDown(window, { key: "Escape" });

    fireEvent.click(radio("Texto"));
    fireEvent.click(screen.getByRole("button", { name: "Começar" }));
    expect(screen.getByTestId("round-bar").textContent).toContain("tempo");
    fireEvent.keyDown(window, { key: "Escape" });

    fireEvent.click(radio("Movimento"));
    fireEvent.click(screen.getByRole("button", { name: "Começar" }));
    expect(screen.getByTestId("round-bar").textContent).toContain("tempo");
    expect(screen.getByTestId("round-bar").textContent).toContain("acertos");
    typeInto(screen.getByRole("textbox", { name: "Teclas do Vim" }), ":q");
    fireEvent.keyDown(screen.getByRole("textbox", { name: "Teclas do Vim" }), { key: "Enter" });

    fireEvent.click(radio("Edição"));
    fireEvent.click(screen.getByRole("button", { name: "Começar" }));
    expect(screen.getByTestId("round-bar").textContent).toContain("tempo");
    expect(screen.getByTestId("round-bar").textContent).toContain("acertos");
  });
});

describe("T19 AC-4: shared Result component", () => {
  it("every training screen uses Result with Jogar de novo and seed", () => {
    setup();

    // Text typing (timed 15s or default 30s)
    fireEvent.click(radio("Texto"));
    fireEvent.click(screen.getByRole("button", { name: "Começar" }));
    typeInto(screen.getByRole("textbox", { name: "Texto digitado" }), "a");
    advance(61_000);
    expect(screen.getByTestId("result")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Jogar de novo" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Próximo" })).toBeNull();
    fireEvent.keyDown(window, { key: "Escape" });

    // Vim Motion
    fireEvent.click(radio("Movimento"));
    fireEvent.click(screen.getByRole("button", { name: "Começar" }));
    typeInto(screen.getByRole("textbox", { name: "Teclas do Vim" }), "l");
    advance(61_000);
    expect(screen.getByTestId("result")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Jogar de novo" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Próximo" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Configurar" }));

    // Vim Edit
    fireEvent.click(radio("Edição"));
    fireEvent.click(screen.getByRole("button", { name: "Começar" }));
    typeInto(screen.getByRole("textbox", { name: "Teclas do Vim" }), "l");
    advance(61_000);
    expect(screen.getByTestId("result")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Jogar de novo" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Próximo" })).toBeNull();
  });

  it("calculation results with zero hits still show skipped items and record", () => {
    const prior: SessionRecord = {
      version: 1,
      mode: "arithmetic",
      finishedAt: 0,
      durationMs: 30_000,
      seed: 1,
      params: ONE_PLUS_ONE,
      log: Array.from({ length: 7 }, () => ({
        problem: { skill: "arithmetic.add", prompt: "1 + 1", answer: "2", seed: 1, params: null },
        outcome: "correct" as const,
        timeMs: 1000,
        corrections: 0,
      })),
    };
    const store = memoryStore({
      [SETTINGS_KEY]: JSON.stringify({ arithmetic: ONE_PLUS_ONE, durationS: 30 }),
      [HISTORY_KEY]: JSON.stringify([prior]),
    });
    setup(store);
    fireEvent.click(screen.getByRole("button", { name: "Começar" }));
    fireEvent.keyDown(screen.getByRole("textbox", { name: "Resposta" }), {
      key: "Enter",
      ctrlKey: true,
    });
    advance(31_000);
    expect(screen.getByTestId("result")).toBeTruthy();
    expect(screen.getByTestId("results-solved").textContent).toContain("0 resolvidas");
    const pairs = screen.getByTestId("results-pairs").textContent ?? "";
    expect(pairs).toContain("puladas1");
    expect(pairs).toContain("seu recorde7");
    expect(screen.getByRole("table", { name: "Puladas" })).toBeTruthy();
  });
});

describe("T19 AC-5: shared History component", () => {
  it("every training item uses the shared History component and empty message", () => {
    setup();
    const empty = "Nenhuma rodada nesta configuração. Enter começa a primeira.";
    for (const label of [
      "Aritmética",
      "Código",
      "Texto",
      "Movimento",
      "Edição",
      "Comandos",
      "Saída",
      "Comandos (Shell)",
      "Prática",
    ]) {
      fireEvent.click(radio(label));
      const history = document.querySelector("[data-panel=history]");
      expect(history?.textContent).toBe(empty);
    }
  });
});

describe("T19 AC-6: uniform controls", () => {
  it("no bordered fieldset appears outside reference panels", () => {
    setup();
    for (const item of ITEMS) {
      fireEvent.click(radio(item.label));
      const fieldsets = Array.from(document.querySelectorAll("fieldset")).filter(
        (fs) => fs.closest("[data-panel=reference]") === null,
      );
      expect(fieldsets).toHaveLength(0);
    }
  });

  it("arithmetic ranges keep each interval together", () => {
    setup();
    const groups = document.querySelectorAll(".arith-range");
    expect(groups).toHaveLength(4);
    const css = readFileSync("src/ui/app.css", "utf8");
    expect(css).toContain(".arith-range");
    expect(css).toContain("white-space: nowrap");
  });
});

describe("T19 AC-7: compact Vim Edit", () => {
  it("vim edit uses a compact level selector with all levels unlocked and links commands to Aprender", () => {
    setup();
    fireEvent.click(radio("Edição"));

    expect(screen.queryByTestId("vim-kinds-details")).toBeNull();
    expect(screen.queryByTestId("vim-locked-notice")).toBeNull();

    const group = screen.getByRole("radiogroup", { name: "Nível" });
    expect(group.className).toContain("levels");
    const radios = within(group).getAllByRole<HTMLInputElement>("radio");
    expect(radios).toHaveLength(8);
    expect(radios[0]?.checked).toBe(true);
    expect(radios.every((r) => !r.disabled)).toBe(true);

    const commands = screen.getByRole<HTMLDetailsElement>("group", { name: "Comandos" });
    fireEvent.click(commands.querySelector("summary")!);
    const cmdBtn = commands.querySelector("button.cmd") as HTMLButtonElement;
    expect(cmdBtn).not.toBeNull();
    fireEvent.click(cmdBtn);
    expect(screen.getByTestId("learn-explanation")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Voltar à trilha" }));
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Vim");
    expect(
      within(screen.getByRole("navigation", { name: "Vim" }))
        .getByRole("button", { name: "Aprender" })
        .getAttribute("aria-pressed"),
    ).toBe("true");
  });
});

describe("T19 AC-8: cumulative Vim Motion commands", () => {
  it("vim motion commands show current level and earlier levels collapsed under já valem", () => {
    const store = memoryStore({
      [VIM_SETTINGS_KEY]: JSON.stringify({ level: 4, durationS: 60 }),
    });
    setup(store);
    fireEvent.click(radio("Movimento"));

    const commands = screen.getByRole<HTMLDetailsElement>("group", {
      name: "Comandos deste nível",
    });
    fireEvent.click(commands.querySelector("summary")!);
    const earlier = screen.getByTestId<HTMLDetailsElement>("vim-earlier-commands");
    expect(earlier.tagName).toBe("DETAILS");
    expect(earlier.open).toBe(false);
    expect(earlier.querySelector("summary")?.textContent).toContain("Já valem");
    expect(earlier.textContent).toContain("h");
    expect(earlier.textContent).toContain("w");
  });
});

describe("T19 AC-9: mobile game layout", () => {
  it("mobile game CSS stacks prompt above answer in --text-xxl", () => {
    const css = readFileSync("src/ui/app.css", "utf8");
    const mobile = css.slice(css.indexOf("@media (max-width: 48rem)"));
    expect(mobile).toContain("flex-direction: column");
    expect(mobile).toContain("var(--text-xxl)");
  });
});

describe("T19 edge cases", () => {
  it("covers Tab in text typing, elapsed timer in code typing, warning tone in RoundBar and Vim motion cmdline edits", () => {
    setup();

    // RoundBar warning tone when <= 10s remain in GameScreen
    fireEvent.click(screen.getByRole("button", { name: "Começar" }));
    advance(115_000);
    expect(screen.getByTestId("timer").className).toContain("warning");
    fireEvent.keyDown(screen.getByRole("textbox", { name: "Resposta" }), { key: "Escape" });

    // Code typing elapsed timer ticks while running
    fireEvent.click(radio("Código"));
    fireEvent.click(screen.getByRole("button", { name: "Começar" }));
    const codeBox = screen.getByRole("textbox", { name: "Código digitado" });
    typeInto(codeBox, "a");
    advance(1100);
    expect(screen.getByTestId("round-bar").textContent).toContain("1 s");
    fireEvent.keyDown(codeBox, { key: "Escape" });

    // Text typing ignores Tab
    fireEvent.click(radio("Texto"));
    fireEvent.click(screen.getByRole("button", { name: "Começar" }));
    const textBox = screen.getByRole("textbox", { name: "Texto digitado" });
    expect(fireEvent.keyDown(textBox, { key: "Tab" })).toBe(false);
    fireEvent.keyDown(textBox, { key: "Escape" });

    // Vim Motion cmdline: Backspace, Escape, and unknown command + Enter
    fireEvent.click(radio("Movimento"));
    fireEvent.click(screen.getByRole("button", { name: "Começar" }));
    const motionBox = screen.getByRole("textbox", { name: "Teclas do Vim" });
    typeInto(motionBox, ":w");
    fireEvent.keyDown(motionBox, { key: "Backspace" });
    expect(screen.getByTestId("vim-status").textContent).toContain(":");
    fireEvent.keyDown(motionBox, { key: "Backspace" });
    expect(screen.getByTestId("vim-status").textContent).toContain("NORMAL");

    typeInto(motionBox, ":q");
    fireEvent.keyDown(motionBox, { key: "Escape" });
    expect(screen.getByTestId("vim-status").textContent).toContain("NORMAL");

    typeInto(motionBox, ":x");
    fireEvent.keyDown(motionBox, { key: "Enter" });
    expect(screen.getByTestId("vim-status").textContent).toContain("NORMAL");
  });
});

const COMMON_DIR = "src/ui/common";
const COMMON_COMPONENTS = [
  "Button",
  "Card",
  "CheckLine",
  "ContestCard",
  "Form",
  "GroupTabs",
  "LevelPicker",
  "Notice",
  "PerformanceBlock",
  "Table",
];

function commonCssFiles(): string[] {
  if (!existsSync(COMMON_DIR)) return [];
  return readdirSync(COMMON_DIR)
    .filter((f) => f.endsWith(".css"))
    .sort();
}

/** Declarations `prop: value` of every rule in a stylesheet, comments removed. */
function declarations(css: string): { prop: string; value: string }[] {
  const out: { prop: string; value: string }[] = [];
  const body = css.replace(/\/\*[\s\S]*?\*\//g, "");
  for (const m of body.matchAll(/([a-z0-9-]+)\s*:\s*([^;{}]+);/g)) {
    out.push({ prop: m[1]!, value: m[2]!.trim() });
  }
  return out;
}

describe("T74 AC-1: one type and space scale", () => {
  it("scale.css defines the type and space scale with today's values", () => {
    const css = existsSync("src/ui/scale.css") ? readFileSync("src/ui/scale.css", "utf8") : "";
    const root = /:root\s*\{([^}]*)\}/.exec(css);

    expect(root).not.toBeNull();
    const tokens = Object.fromEntries(
      declarations(`x{${root![1]!}}`).map(({ prop, value }) => [prop, value]),
    );
    expect(tokens).toEqual({
      "--text-sm": "0.8125rem",
      "--text-md": "1rem",
      "--text-lg": "1.25rem",
      "--text-xl": "2rem",
      "--text-xxl": "4.5rem",
      "--space-1": "0.25rem",
      "--space-2": "0.5rem",
      "--space-3": "1rem",
      "--space-4": "1.5rem",
      "--space-5": "3rem",
    });
  });

  it("app.css imports scale.css and no longer defines scale tokens", () => {
    const css = readFileSync("src/ui/app.css", "utf8");
    const firstRule = css
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .split("\n")
      .map((l) => l.trim())
      .find((l) => l !== "");

    expect(firstRule).toBe('@import "./scale.css";');
    expect(css).not.toMatch(/--(text|space)-[\w-]*\s*:/);
  });

  it("common component css uses only scale tokens for size and spacing", () => {
    const files = commonCssFiles();
    expect(files).toEqual(COMMON_COMPONENTS.map((c) => `${c}.css`));

    const bad: string[] = [];
    for (const file of files) {
      const css = readFileSync(`${COMMON_DIR}/${file}`, "utf8");
      for (const { prop, value } of declarations(css)) {
        if (prop === "font-size" && !/^var\(--text-(sm|md|lg|xl|xxl)\)$/.test(value)) {
          bad.push(`${file}: ${prop}: ${value}`);
        }
        if (/^(padding|margin|gap|row-gap|column-gap)(-[a-z-]+)?$/.test(prop)) {
          const parts = value.split(/\s+/);
          if (!parts.every((p) => p === "0" || /^var\(--space-[1-5]\)$/.test(p))) {
            bad.push(`${file}: ${prop}: ${value}`);
          }
        }
      }
    }
    expect(bad).toEqual([]);
  });
});

describe("T74 AC-2: common components and smaller app.css", () => {
  it("each common component imports its own css file", () => {
    for (const name of COMMON_COMPONENTS) {
      const path = `${COMMON_DIR}/${name}.tsx`;
      const source = existsSync(path) ? readFileSync(path, "utf8") : "";
      expect(source, path).toContain(`import "./${name}.css";`);
      expect(existsSync(`${COMMON_DIR}/${name}.css`), `${name}.css`).toBe(true);
    }
  });

  it("app.css is smaller than at the start of T74", () => {
    const lines = readFileSync("src/ui/app.css", "utf8").trimEnd().split("\n").length;

    expect(lines).toBeLessThan(3914);
  });
});

describe("T74 AC-3: shared timer", () => {
  it("migrated screens use useTimer instead of their own interval", () => {
    const screens = [
      "GameScreen",
      "TypingScreen",
      "TextTypingScreen",
      "WeakTypingScreen",
      "StlScreen",
      "CompileScreen",
      "IcpcScreen",
      "WaScreen",
    ];
    const bad: string[] = [];
    for (const name of screens) {
      const source = readFileSync(`src/ui/${name}.tsx`, "utf8");
      if (source.includes("setInterval")) bad.push(`${name} has setInterval`);
      if (!/\buseTimer\(clock,/.test(source)) bad.push(`${name} does not call useTimer`);
      if (!/from "\.\/useTimer"/.test(source)) bad.push(`${name} does not import useTimer`);
    }
    expect(bad).toEqual([]);
  });
});

describe("T78 AC-1: shared form components", () => {
  it("Field renders a label.field with its text and labels its child", () => {
    const { container } = render(
      <Field label="Tempo (s)">
        <input type="number" defaultValue={60} />
      </Field>,
    );
    const label = container.querySelector("label.field");
    expect(label).not.toBeNull();
    expect(label?.querySelector(".field-label")?.textContent).toBe("Tempo (s)");
    expect(screen.getByLabelText("Tempo (s)").tagName).toBe("INPUT");
  });

  it("OptionGroup renders a named group with its legend and children", () => {
    render(
      <OptionGroup legend="Operações">
        <input type="checkbox" aria-label="soma" />
      </OptionGroup>,
    );
    const group = screen.getByRole("group", { name: "Operações" });
    expect(group.className).toContain("option-group");
    expect(group.querySelector(".option-group-legend")?.textContent).toBe("Operações");
    expect(within(group).getByRole("checkbox", { name: "soma" })).toBeTruthy();
  });

  it("StartButton without onClick is a submit button named Começar with an Enter hint", () => {
    const { container } = render(<StartButton />);
    const button = screen.getByRole("button", { name: "Começar" });
    expect(button.getAttribute("type")).toBe("submit");
    expect(button.querySelector("kbd")?.textContent).toBe("Enter");
    expect(button.className).toContain("start");
    expect(container.querySelector(".actions.start-row")).not.toBeNull();
    expect((button as HTMLButtonElement).disabled).toBe(false);
  });

  it("StartButton respects disabled", () => {
    render(<StartButton disabled />);
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Começar" }).disabled).toBe(true);
  });

  it("StartButton with onClick is a plain button without kbd that calls onClick once", () => {
    const onClick = vi.fn();
    render(<StartButton label="Começar treino do dia" onClick={onClick} />);
    const button = screen.getByRole("button", { name: "Começar treino do dia" });
    expect(button.getAttribute("type")).toBe("button");
    expect(button.querySelector("kbd")).toBeNull();
    expect(button.textContent).toBe("Começar treino do dia");
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("config and daily screens use the shared form components", () => {
    const config = readFileSync("src/ui/ConfigScreen.tsx", "utf8");
    const daily = readFileSync("src/ui/DailyScreen.tsx", "utf8");
    const formImport = /import \{([^}]*)\} from "\.\/common\/Form"/;
    const configNames = formImport.exec(config)?.[1] ?? "";
    const dailyNames = formImport.exec(daily)?.[1] ?? "";
    for (const name of ["ChoiceCard", "OptionGroup", "Segmented", "StartButton", "Switch"]) {
      expect(configNames).toContain(name);
      expect(config).toContain(`<${name}`);
    }
    expect(dailyNames).toContain("StartButton");
    expect(daily).toContain("<StartButton");
    expect(config).not.toContain('className="primary start"');
    expect(daily).not.toContain('className="primary start"');
  });
});

describe("T120 AC-5: learn screens do not take the word-delete shortcut", () => {
  it("learn screens ignore Ctrl+Backspace", () => {
    const { view } = setup();
    fireEvent.click(radio("Aprender"));
    const firstLesson = within(screen.getByRole("region", { name: "Trilha" })).getAllByRole(
      "button",
    )[0] as HTMLElement;
    fireEvent.click(firstLesson);
    fireEvent.click(screen.getByRole("button", { name: "Pular para Praticar" }));
    const learnBox = screen.getByRole("textbox", { name: "Teclas do Vim" });
    typeInto(learnBox, "lll");
    const before = view.container.innerHTML;

    for (const modifier of ["ctrlKey", "altKey", "metaKey"] as const) {
      fireEvent.keyDown(learnBox, { key: "Backspace", [modifier]: true });
    }

    expect(view.container.innerHTML).toBe(before);
    expect(screen.getByRole("textbox", { name: "Teclas do Vim" })).toBe(learnBox);
  });
});
