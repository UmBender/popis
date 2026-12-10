// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { manualClock } from "../core/clock";
import { SESSION_ITEMS } from "../gdb/bugs";
import { GDB_CMD_KINDS, generateCommandItem } from "../gdb/cmd-drill";
import { GDB_OUT_KINDS, GDB_OUT_LEVELS, generateOutputItem } from "../gdb/out-drill";
import type { TrainingEvent } from "../stats/event";
import { newCard } from "../stats/fsrs";
import { recordEvents } from "../storage/events";
import { memoryStore } from "../storage/history";
import { loadReviewCards, saveReviewCards, type GdbReviewCard } from "../storage/review";
import { App } from "./App";
import { GdbReviewCard as ReviewCard } from "./gdb/ReviewCard";
import { leaveHome } from "./testing/leaveHome";

const NOW = 1_800_000_000_000;
const cmd = generateCommandItem(7, 0, GDB_CMD_KINDS);
const out = generateOutputItem(9, 0, GDB_OUT_LEVELS[0]!, GDB_OUT_KINDS);
const session = SESSION_ITEMS[0]!;
const base = { label: "rótulo", card: newCard(NOW) };
const cards: readonly (readonly [GdbReviewCard, string])[] = [
  [{ ...base, id: "c", kind: "gdb-cmd", kc: cmd.kc, item: cmd }, cmd.canonical],
  [{ ...base, id: "o", kind: "gdb-out", kc: out.kc, item: out }, out.canonical],
  [{ ...base, id: "s", kind: "gdb-session", kc: "gdb.session.x", item: session }, session.answer],
];

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const type = (value: string) => {
  fireEvent.click(screen.getByRole("button", { name: "Abrir" }));
  const input = screen.getByLabelText("Resposta do cartão");
  fireEvent.change(input, { target: { value } });
  return input;
};

describe("gdb review card (T28 AC-6)", () => {
  for (const [card, answer] of cards) {
    it(`${card.kind} card grades the right answer as 3`, () => {
      const onMark = vi.fn();
      render(<ReviewCard card={card} onMark={onMark} />);

      fireEvent.keyDown(type(answer), { key: "Enter" });
      fireEvent.click(screen.getByRole("button", { name: "Concluir" }));

      expect(onMark).toHaveBeenCalledWith(card.id, 3);
    });
  }

  it("a wrong answer is graded as 1 and an empty one is ignored", () => {
    const onMark = vi.fn();
    render(<ReviewCard card={cards[2]![0]} onMark={onMark} />);

    const input = type(" ");
    fireEvent.keyDown(input, { key: "a" });
    fireEvent.click(screen.getByRole("button", { name: "Conferir" }));
    expect(screen.queryByRole("button", { name: "Concluir" })).toBeNull();
    fireEvent.change(input, { target: { value: "nada disso" } });
    fireEvent.click(screen.getByRole("button", { name: "Conferir" }));
    fireEvent.click(screen.getByRole("button", { name: "Concluir" }));

    expect(onMark).toHaveBeenCalledWith("s", 1);
  });

  it("gdb-out card lists the locals only when the stop has some", () => {
    const withLocals = { ...out, locals: [{ name: "x", value: "3" }] };
    render(<ReviewCard card={{ ...cards[1]![0], item: withLocals } as GdbReviewCard} />);
    fireEvent.click(screen.getByRole("button", { name: "Abrir" }));
    expect(document.body.textContent).toContain("Locais: x = 3");
    cleanup();

    render(
      <ReviewCard card={{ ...cards[1]![0], item: { ...out, locals: [] } } as GdbReviewCard} />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Abrir" }));
    expect(document.body.textContent).not.toContain("Locais:");
    expect(document.body.textContent).toContain(`(gdb) ${out.command}`);
  });

  it("gdb-session card shows the input only when the program reads one", () => {
    const withInput = { ...session, input: "5\n" };
    render(<ReviewCard card={{ ...cards[2]![0], item: withInput } as GdbReviewCard} />);
    fireEvent.click(screen.getByRole("button", { name: "Abrir" }));
    expect(document.body.textContent).toContain("Entrada: 5");
    cleanup();

    const noInput = { ...session, input: "" };
    render(<ReviewCard card={{ ...cards[2]![0], item: noInput } as GdbReviewCard} />);
    fireEvent.click(screen.getByRole("button", { name: "Abrir" }));
    expect(document.body.textContent).not.toContain("Entrada:");
    expect(document.body.textContent).toContain(session.question);
  });
});

describe("gdb in the app (T28 AC-6)", () => {
  const open = (store = memoryStore()) => {
    render(<App clock={manualClock(NOW)} store={store} newSeed={() => 7} narrow={false} />);
    leaveHome(store);
    return store;
  };

  it("Revisar lists a due gdb card and reschedules it once answered", () => {
    const store = memoryStore();
    saveReviewCards(store, [{ ...cards[2]![0], card: newCard(NOW - 1) }]);
    open(store);

    fireEvent.click(screen.getByRole("radio", { name: "Revisar" }));
    expect(screen.getByTestId("gdb-review-cards").textContent).toContain("rótulo");
    fireEvent.keyDown(type(session.answer), { key: "Enter" });
    act(() => {
      fireEvent.click(screen.getByRole("button", { name: "Concluir" }));
    });

    expect(loadReviewCards(store)[0]!.card.reps).toBeGreaterThan(0);
  });

  it("Evolução lists gdb sessions and opens the lesson of a stalled command", () => {
    const store = memoryStore();
    const events: TrainingEvent[] = Array.from({ length: 22 }, (_, i) => ({
      at: NOW - (30 - i) * 60_000,
      drill: "gdb.cmd",
      config: "L1",
      kc: cmd.kc,
      ok: i % 2 === 0,
      timeMs: 1500,
      extra: { seed: i + 1, i },
    }));
    events.push({ ...events[0]!, drill: "gdb.session", kc: "gdb.session.off-by-one" });
    events.push(
      ...events.slice(0, 22).map((e) => ({ ...e, drill: "gdb.out" as const, kc: out.kc })),
    );
    recordEvents(store, events, NOW);
    open(store);

    fireEvent.click(screen.getByRole("radio", { name: "Evolução" }));
    expect(document.body.textContent).toContain("GDB: Sessão");
    fireEvent.click(screen.getAllByRole("button", { name: "Ver lição no Aprender" })[0]!);

    expect(screen.queryByRole("button", { name: "Ver lição no Aprender" })).toBeNull();
  });
});
