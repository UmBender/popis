// @vitest-environment jsdom
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { manualClock, type ManualClock } from "../core/clock";
import { generateCommandItem } from "../gdb/cmd-drill";
import { loadEvents } from "../storage/events";
import { GDB_KEY, loadGdbResults, loadGdbSettings } from "../storage/gdb";
import { memoryStore, type KeyValueStore } from "../storage/history";
import { App } from "./App";
import { GdbScreen } from "./GdbScreen";

// T25 AC-5: GDB Comandos screen: code with line numbers/arrow/breakpoints/session,
// alias acceptance, wrong feedback with canonical command, 60 s timer, results and T22 events.

const SEED = 23;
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

function setup(store: KeyValueStore = memoryStore(), start = true) {
  const onLearn = vi.fn();
  const onRunning = vi.fn();
  render(
    <GdbScreen
      drill="commands"
      clock={clock}
      store={store}
      newSeed={() => SEED}
      onBack={vi.fn()}
      onRunning={onRunning}
      onLearn={onLearn}
    />,
  );
  if (start) startRound();
  return { store, onLearn, onRunning };
}

function startRound() {
  fireEvent.click(screen.getByRole("button", { name: "Começar" }));
}

const input = () => screen.getByRole<HTMLInputElement>("textbox", { name: "Comando gdb" });

function submit(cmd: string) {
  const box = input();
  fireEvent.change(box, { target: { value: cmd } });
  fireEvent.keyDown(box, { key: "Enter" });
}

describe("GdbScreen Commands mode (AC-5)", () => {
  it("Enter submits and an accepted alias counts as correct", () => {
    const store = memoryStore({
      [GDB_KEY]: JSON.stringify({ durationS: 60, kinds: ["break-linha"] }),
    });
    setup(store);

    const item0 = generateCommandItem(SEED, 0, ["break-linha"]);
    expect(screen.getByTestId("gdb-prompt").textContent).toBe(item0.prompt);
    expect(screen.getByTestId("gdb-code").textContent).toContain(item0.lines[0] ?? "");
    expect(screen.getByTestId("gdb-session")).toBeTruthy();

    // Submit an accepted alias instead of the canonical form.
    const alias = item0.alternatives[0] ?? item0.canonical;
    submit(alias);

    expect(screen.getByTestId("gdb-score").textContent).toBe("1");
    expect(screen.getByTestId("gdb-feedback").getAttribute("data-outcome")).toBe("correct");

    // Advances to item 1.
    const item1 = generateCommandItem(SEED, 1, ["break-linha"]);
    expect(screen.getByTestId("gdb-prompt").textContent).toBe(item1.prompt);
  });

  it("a wrong command shows the canonical form and moves on", () => {
    const store = memoryStore({
      [GDB_KEY]: JSON.stringify({ durationS: 60, kinds: ["break-linha"] }),
    });
    setup(store);

    const item0 = generateCommandItem(SEED, 0, ["break-linha"]);
    const item1 = generateCommandItem(SEED, 1, ["break-linha"]);

    submit("step");

    const feedback = screen.getByTestId("gdb-feedback");
    expect(feedback.getAttribute("data-outcome")).toBe("wrong");
    expect(feedback.textContent).toContain(item0.canonical);
    expect(screen.getByTestId("gdb-score").textContent).toBe("0");
    // Immediately moved on to item 1.
    expect(screen.getByTestId("gdb-prompt").textContent).toBe(item1.prompt);
  });

  it("the round ends at 60 s on the fake clock", () => {
    const store = memoryStore({
      [GDB_KEY]: JSON.stringify({ durationS: 60, kinds: ["break-linha", "andar"] }),
    });
    setup(store);

    const item0 = generateCommandItem(SEED, 0, ["break-linha", "andar"]);
    submit(item0.canonical);
    submit("zzz");

    expect(screen.getByTestId("gdb-time").textContent).toBe("60 s");
    advance(60_500);

    expect(screen.getByTestId("result")).toBeTruthy();
    expect(screen.getByTestId("gdb-kind-table")).toBeTruthy();
    expect(screen.getByTestId("gdb-wrong-list").textContent).toContain("zzz");
    expect(loadGdbResults(store)).toHaveLength(1);

    const events = loadEvents(store);
    expect(events).toHaveLength(2);
    expect(events.every((e) => e.drill === "gdb.cmd")).toBe(true);
    expect(events[0]?.kc).toBe(item0.kc);
    expect(events[0]?.ok).toBe(true);
    expect(events[1]?.ok).toBe(false);
  });

  it("renders page 1 config with GroupTabs, collapsed kinds with count and disabled last kind, collapsed reference, and opens page 2", () => {
    const { store, onRunning } = setup(memoryStore(), false);
    expect(document.querySelector("form.screen.config.gdb")).not.toBeNull();
    expect(screen.getByRole("heading", { level: 1, name: "GDB" })).toBeTruthy();
    expect(
      within(screen.getByRole("navigation", { name: "GDB" }))
        .getByRole("button", { name: "Comandos" })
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
    expect(screen.queryByTestId("gdb-code")).toBeNull();

    const kindsDetails = screen.getByTestId<HTMLDetailsElement>("gdb-kinds-details");
    expect(kindsDetails.open).toBe(false);
    expect(kindsDetails.querySelector("summary")?.textContent).toContain("14 de 14 marcados");
    fireEvent.click(kindsDetails.querySelector("summary")!);

    const cards = Array.from(
      kindsDetails.querySelectorAll<HTMLInputElement>("input[type=checkbox]"),
    );
    expect(cards).toHaveLength(14);
    for (let i = 0; i < 13; i++) fireEvent.click(cards[i]!);
    expect(kindsDetails.querySelector("summary")?.textContent).toContain("1 de 14 marcados");
    expect(cards[13]?.disabled).toBe(true);
    expect(loadGdbSettings(store).kinds).toHaveLength(1);

    fireEvent.keyDown(document.body, { key: "Enter" });
    expect(onRunning).toHaveBeenLastCalledWith(true);
    expect(screen.queryByRole("navigation", { name: "GDB" })).toBeNull();
    expect(screen.queryByRole("region", { name: "Configuração" })).toBeNull();
    expect(document.activeElement).toBe(input());
    expect(document.body.textContent).toContain("O tempo começa na primeira tecla");
  });

  it("supports kind toggles, skip, restart, Esc exit and opens from the app tree", () => {
    const store = memoryStore();
    render(<App clock={clock} store={store} newSeed={() => SEED} />);

    fireEvent.click(screen.getByRole("radio", { name: "Comandos" }));
    expect(screen.getByRole("heading", { level: 1, name: "GDB" })).toBeTruthy();

    // Open kind selector and uncheck one kind; setting persists to popis.gdb.
    const kindsSummary = screen.getByText("Tipos de comando");
    fireEvent.click(kindsSummary);
    const iniciarCheckbox = screen.getByRole<HTMLInputElement>("checkbox", { name: /Iniciar/ });
    fireEvent.click(iniciarCheckbox);
    expect(loadGdbSettings(store).kinds).not.toContain("iniciar");

    // Start round via Começar, type, skip with Ctrl+Enter, exit with Esc.
    startRound();
    const box = input();
    fireEvent.change(box, { target: { value: "b" } });
    expect(screen.queryByRole("radiogroup", { name: "Treinos" })).toBeNull();

    fireEvent.keyDown(box, { key: "Enter", ctrlKey: true });
    expect(screen.getByTestId("gdb-feedback").getAttribute("data-outcome")).toBe("skipped");

    fireEvent.keyDown(box, { key: "Escape" });
    expect(screen.getByRole("radiogroup", { name: "Treinos" })).toBeTruthy();
    expect(screen.getByRole("region", { name: "Configuração" })).toBeTruthy();
  });

  it("command button in the Comandos reference panel jumps to the command lesson", () => {
    const { onLearn } = setup(memoryStore(), false);
    const ref = screen.getByRole<HTMLDetailsElement>("group", { name: "Comandos" });
    expect(ref.open).toBe(false);
    fireEvent.click(ref.querySelector("summary")!);
    expect(within(ref).queryByRole("button", { name: "aprender" })).toBeNull();
    const links = ref.querySelectorAll<HTMLButtonElement>("button.cmd");
    expect(links.length).toBeGreaterThanOrEqual(30);
    fireEvent.click(links[0]!);
    expect(onLearn).toHaveBeenCalledTimes(1);
    expect(typeof onLearn.mock.calls[0]?.[0]).toBe("string");
  });

  it("handles duration change, form submit button, restart shortcut, warning tone and results keyboard", () => {
    const store = memoryStore({
      [GDB_KEY]: JSON.stringify({ durationS: 60, kinds: ["gerir"] }),
    });
    setup(store, false);

    // Change duration to 30 s via Segmented.
    fireEvent.click(
      within(screen.getByRole("radiogroup", { name: "Duração" })).getByRole("radio", {
        name: "30 s",
      }),
    );
    expect(loadGdbSettings(store).durationS).toBe(30);
    startRound();

    // Empty Enter and non-Enter keys do nothing.
    fireEvent.keyDown(input(), { key: "a" });
    fireEvent.keyDown(input(), { key: "Enter" });
    expect(screen.queryByTestId("gdb-feedback")).toBeNull();

    // Submit via the Enviar button (form submit) with a valid command -> 1 acerto (singular).
    const item0 = generateCommandItem(SEED, 0, ["gerir"]);
    fireEvent.change(input(), { target: { value: item0.canonical } });
    fireEvent.click(screen.getByRole("button", { name: "Enviar" }));
    expect(screen.getByTestId("gdb-score").textContent).toBe("1");

    // Advance into <= 10 s warning zone, then expire at 30 s.
    advance(25_000);
    expect(screen.getByTestId("gdb-time").className).toContain("warning");
    advance(6_000);
    expect(screen.getByTestId("gdb-final-score").textContent).toBe("1 acerto em 30 s");

    // Clicking Jogar de novo starts a fresh round on page 2.
    fireEvent.click(screen.getByRole("button", { name: "Jogar de novo" }));
    expect(screen.queryByTestId("result")).toBeNull();

    // Ctrl+Shift+Enter restarts mid-round; Enter on results restarts, Configurar/Escape returns to page 1.
    fireEvent.change(input(), { target: { value: "zzz" } });
    fireEvent.keyDown(input(), { key: "Enter", ctrlKey: true, shiftKey: true });
    expect(input().value).toBe("");

    fireEvent.change(input(), { target: { value: "zzz" } });
    advance(31_000);
    expect(screen.getByTestId("result")).toBeTruthy();
    fireEvent.keyDown(window, { key: "Enter" });
    expect(screen.queryByTestId("result")).toBeNull();

    fireEvent.change(input(), { target: { value: "zzz" } });
    advance(31_000);
    expect(screen.getByTestId("result")).toBeTruthy();
    fireEvent.keyDown(window, { key: "a" });
    expect(screen.getByTestId("result")).toBeTruthy();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.getByRole("region", { name: "Configuração" })).toBeTruthy();

    startRound();
    fireEvent.change(input(), { target: { value: "zzz" } });
    advance(31_000);
    fireEvent.click(screen.getByRole("button", { name: "Configurar" }));
    expect(screen.getByRole("region", { name: "Configuração" })).toBeTruthy();
    expect(screen.getByTestId("gdb-summary").textContent).toContain("Melhor");
  });
});
