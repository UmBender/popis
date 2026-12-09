// @vitest-environment jsdom
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import type { ReactElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { manualClock, type ManualClock } from "../../core/clock";
import { memoryStore, type KeyValueStore } from "../../storage/history";
import { CompileScreen } from "../CompileScreen";
import { IcpcScreen } from "../IcpcScreen";
import { StlScreen } from "../StlScreen";
import { WaScreen } from "../WaScreen";

// T96 AC-1, AC-2, AC-9: the four Maratona drills share the two-page flow of T87/T90 and the five
// pages share the "Maratona" tabs.

const TAB_LABELS = ["Ler o erro", "Caça ao WA", "STL", "Placar", "Guia"];
const TAB_IDS = ["compile-read", "wa-hunt", "stl", "icpc", "guide"];

type Props = {
  clock: ManualClock;
  store: KeyValueStore;
  newSeed: () => number;
  onBack: () => void;
  onRunning: (running: boolean) => void;
  onSelectTab: (id: string) => void;
};

type Drill = {
  readonly name: string;
  readonly tab: string;
  readonly element: (props: Props) => ReactElement;
  /** First action that starts the clock, then whatever finishes the round. */
  readonly finish: () => void;
};

const PAST_THE_END_MS = 130_000;
const ctrlEnter = { key: "Enter", ctrlKey: true };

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

const DRILLS: readonly Drill[] = [
  {
    name: "Ler o erro",
    tab: "Ler o erro",
    element: (p) => <CompileScreen {...p} />,
    finish: () => {
      fireEvent.click(screen.getByRole("button", { name: "Linha 1" }));
      advance(PAST_THE_END_MS);
    },
  },
  {
    name: "Caça ao WA",
    tab: "Caça ao WA",
    element: (p) => <WaScreen {...p} />,
    finish: () => {
      fireEvent.click(screen.getByRole("button", { name: "Linha 1" }));
      for (let i = 0; i < 5; i++) fireEvent.keyDown(window, ctrlEnter);
    },
  },
  {
    name: "STL",
    tab: "STL",
    element: (p) => <StlScreen {...p} />,
    finish: () => {
      fireEvent.change(screen.getByRole("textbox"), { target: { value: "1" } });
      advance(PAST_THE_END_MS);
    },
  },
  {
    name: "Placar",
    tab: "Placar",
    element: (p) => <IcpcScreen {...p} />,
    finish: () => {
      fireEvent.change(screen.getByRole("textbox"), { target: { value: "1" } });
      advance(PAST_THE_END_MS);
    },
  },
];

function mount(drill: Drill) {
  const onRunning = vi.fn();
  const onSelectTab = vi.fn<(id: string) => void>();
  let seed = 7;
  const newSeed = vi.fn(() => seed++);
  render(
    drill.element({
      clock,
      store: memoryStore(),
      newSeed,
      onBack: vi.fn(),
      onRunning,
      onSelectTab,
    }),
  );
  return { onRunning, onSelectTab, newSeed };
}

const start = () => {
  fireEvent.click(screen.getByRole("button", { name: "Começar" }));
};
const onConfigPage = () => screen.queryByRole("region", { name: "Configuração" }) !== null;
const roundIsVisible = () => screen.queryAllByText("tempo").length > 0;

describe.each(DRILLS)("Maratona page $name (T96)", (drill) => {
  it("opens on the config page with the Maratona tabs, Configuração card, Começar and Desempenho (AC-1, AC-2)", () => {
    const { onRunning } = mount(drill);

    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Maratona");
    const tabs = within(screen.getByRole("navigation", { name: "Maratona" })).getAllByRole(
      "button",
    );
    expect(tabs.map((t) => t.textContent)).toEqual(TAB_LABELS);
    expect(
      tabs.filter((t) => t.getAttribute("aria-pressed") === "true").map((t) => t.textContent),
    ).toEqual([drill.tab]);
    expect(document.querySelector(".screen.config")).not.toBeNull();
    expect(onConfigPage()).toBe(true);
    expect(screen.getByRole("button", { name: "Começar" })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 2, name: "Desempenho" })).toBeTruthy();
    expect(document.querySelector("details[data-panel='reference']")).not.toBeNull();
    expect(roundIsVisible()).toBe(false);
    expect(onRunning).not.toHaveBeenCalledWith(true);
  });

  it("tabs call onSelectTab with the item id of the chosen page (AC-2)", () => {
    const { onSelectTab } = mount(drill);

    const tabs = within(screen.getByRole("navigation", { name: "Maratona" })).getAllByRole(
      "button",
    );
    tabs.forEach((tab) => {
      fireEvent.click(tab);
    });
    expect(onSelectTab.mock.calls.map(([id]) => id)).toEqual(TAB_IDS);
  });

  it("Começar opens the round, hides tabs, Configuração, consulta and Desempenho, and reports onRunning(true) (AC-1)", () => {
    const { onRunning } = mount(drill);

    start();

    expect(roundIsVisible()).toBe(true);
    expect(onConfigPage()).toBe(false);
    expect(screen.queryByRole("navigation", { name: "Maratona" })).toBeNull();
    expect(screen.queryByRole("heading", { level: 2, name: "Desempenho" })).toBeNull();
    expect(document.querySelector("details[data-panel='reference']")).toBeNull();
    expect(screen.getByText(/O tempo começa na primeira/)).toBeTruthy();
    expect(onRunning).toHaveBeenLastCalledWith(true);
  });

  it("Enter on the config page starts the round (AC-1)", () => {
    mount(drill);
    expect(roundIsVisible()).toBe(false);

    fireEvent.keyDown(document.body, { key: "Enter" });

    expect(roundIsVisible()).toBe(true);
    expect(onConfigPage()).toBe(false);
  });

  it("Esc discards the unfinished round and returns to the config page (AC-1)", () => {
    const { onRunning } = mount(drill);
    start();

    fireEvent.keyDown(window, { key: "Escape" });

    expect(onConfigPage()).toBe(true);
    expect(roundIsVisible()).toBe(false);
    expect(screen.getByRole("navigation", { name: "Maratona" })).toBeTruthy();
    expect(onRunning).toHaveBeenLastCalledWith(false);
  });

  it("results offer Jogar de novo (Enter) and Configurar, with Esc going back to the config page (AC-1)", () => {
    const { newSeed } = mount(drill);
    start();
    drill.finish();

    expect(screen.getByTestId("result")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Jogar de novo" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Configurar" }));
    expect(onConfigPage()).toBe(true);
    expect(screen.queryByTestId("result")).toBeNull();
    const seedsAfterConfigure = newSeed.mock.calls.length;

    start();
    drill.finish();
    fireEvent.keyDown(window, { key: "Enter" });
    expect(screen.queryByTestId("result")).toBeNull();
    expect(roundIsVisible()).toBe(true);
    expect(newSeed.mock.calls.length).toBeGreaterThan(seedsAfterConfigure);

    drill.finish();
    expect(screen.getByTestId("result")).toBeTruthy();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(onConfigPage()).toBe(true);
  });

  it("config page has no select and no [x] box and the tabs stay in one row (AC-9)", () => {
    mount(drill);

    expect(document.querySelector("select")).toBeNull();
    expect(screen.queryByRole("combobox")).toBeNull();
    expect(document.body.textContent).not.toMatch(/\[[x ]\]/);
    expect(document.querySelectorAll(".group-tabs-header")).toHaveLength(1);
  });
});
