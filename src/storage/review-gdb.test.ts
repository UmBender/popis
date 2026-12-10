import { describe, expect, it } from "vitest";
import { sessionKc, SESSION_ITEMS } from "../gdb/bugs";
import { GDB_CMD_KINDS, generateCommandItem } from "../gdb/cmd-drill";
import { GDB_OUT_KINDS, GDB_OUT_LEVELS, generateOutputItem } from "../gdb/out-drill";
import type { GdbOutItemResult } from "../gdb/out-round";
import type { GdbItemResult } from "../gdb/round";
import type { TrainingEvent } from "../stats/event";
import { memoryStore } from "./history";
import {
  loadReviewCards,
  recordGdbCommandReview,
  recordGdbOutputReview,
  recordGdbSessionReview,
  REVIEW_CARDS_KEY,
} from "./review";

const NOW = 1_800_000_000_000;

const cmdItem = generateCommandItem(7, 0, GDB_CMD_KINDS);
const outItem = generateOutputItem(9, 0, GDB_OUT_LEVELS[0]!, GDB_OUT_KINDS);
const sessionItem = SESSION_ITEMS[0]!;

function cmdResult(over: Partial<GdbItemResult> = {}): GdbItemResult {
  return {
    index: cmdItem.index,
    seed: cmdItem.seed,
    kind: cmdItem.kind,
    kc: cmdItem.kc,
    prompt: cmdItem.prompt,
    canonical: cmdItem.canonical,
    typed: cmdItem.canonical,
    ok: true,
    skipped: false,
    reason: "",
    timeMs: 1000,
    ...over,
  };
}

function outResult(over: Partial<GdbOutItemResult> = {}): GdbOutItemResult {
  return {
    index: outItem.index,
    seed: outItem.seed,
    level: outItem.level,
    kind: outItem.kind,
    kc: outItem.kc,
    command: outItem.command,
    canonical: outItem.canonical,
    typed: outItem.canonical,
    ok: true,
    skipped: false,
    reason: "",
    timeMs: 1000,
    ...over,
  };
}

/** Ten fast right answers on the command's KC: a 1 s median. */
const history: TrainingEvent[] = Array.from({ length: 10 }, (_, i) => ({
  at: NOW - (i + 1) * 60_000,
  drill: "gdb.cmd",
  config: "L1",
  kc: cmdItem.kc,
  ok: true,
  timeMs: 1000,
  extra: { seed: i, i },
}));

describe("gdb review cards (T28 AC-1)", () => {
  it("command review turns a wrong command into a gdb-cmd card with the literal item", () => {
    const store = memoryStore();
    const cards = recordGdbCommandReview(
      store,
      [{ result: cmdResult({ ok: false, typed: "nope" }), item: cmdItem }],
      [],
      NOW,
    );
    expect(cards).toHaveLength(1);
    const card = cards[0]!;
    expect(card.kind).toBe("gdb-cmd");
    expect(card.id).toBe(`gdb.cmd#${String(cmdItem.seed)}#${String(cmdItem.index)}`);
    if (card.kind !== "gdb-cmd") throw new Error("kind");
    expect(card.kc).toBe(cmdItem.kc);
    expect(card.item).toEqual(cmdItem);
    expect(card.label).toBe(cmdItem.prompt);
    expect(card.card.reps).toBe(0);
    expect(loadReviewCards(store)).toEqual(cards);
  });

  it("command review turns a skipped command into a card", () => {
    const store = memoryStore();
    const cards = recordGdbCommandReview(
      store,
      [{ result: cmdResult({ ok: false, skipped: true }), item: cmdItem }],
      [],
      NOW,
    );
    expect(cards.map((c) => c.kind)).toEqual(["gdb-cmd"]);
  });

  it("command review turns a slow right command into a card", () => {
    const store = memoryStore();
    const cards = recordGdbCommandReview(
      store,
      [{ result: cmdResult({ timeMs: 5000 }), item: cmdItem }],
      history,
      NOW,
    );
    expect(cards.map((c) => c.kind)).toEqual(["gdb-cmd"]);
  });

  it("command review skips a right command within the time", () => {
    const store = memoryStore();
    const cards = recordGdbCommandReview(
      store,
      [{ result: cmdResult({ timeMs: 1000 }), item: cmdItem }],
      history,
      NOW,
    );
    expect(cards).toEqual([]);
  });

  it("command review reschedules an existing card instead of duplicating it", () => {
    const store = memoryStore();
    const entry = { result: cmdResult({ ok: false }), item: cmdItem };
    recordGdbCommandReview(store, [entry], [], NOW);
    const cards = recordGdbCommandReview(store, [entry], [], NOW + 60_000);
    expect(cards).toHaveLength(1);
    expect(cards[0]!.card.reps).toBe(1);
    expect(cards[0]!.card.lastReviewAt).toBe(NOW + 60_000);
  });

  it("output review turns a wrong value into a gdb-out card with the literal item", () => {
    const store = memoryStore();
    const cards = recordGdbOutputReview(
      store,
      [{ result: outResult({ ok: false, typed: "0" }), item: outItem }],
      NOW,
    );
    expect(cards).toHaveLength(1);
    const card = cards[0]!;
    expect(card.id).toBe(`gdb.out#${String(outItem.seed)}#${String(outItem.index)}`);
    if (card.kind !== "gdb-out") throw new Error("kind");
    expect(card.kc).toBe(outItem.kc);
    expect(card.item).toEqual(outItem);
    expect(card.label).toBe(`${outItem.command} → ${outItem.canonical}`);
  });

  it("output review skips a right value even when it is slow", () => {
    const store = memoryStore();
    const cards = recordGdbOutputReview(
      store,
      [{ result: outResult({ timeMs: 60_000 }), item: outItem }],
      NOW,
    );
    expect(cards).toEqual([]);
  });

  it("output review turns a skipped value into a card", () => {
    const store = memoryStore();
    const cards = recordGdbOutputReview(
      store,
      [{ result: outResult({ ok: false, skipped: true }), item: outItem }],
      NOW,
    );
    expect(cards.map((c) => c.kind)).toEqual(["gdb-out"]);
  });

  it("session review turns a failed session into a gdb-session card", () => {
    const store = memoryStore();
    const cards = recordGdbSessionReview(store, sessionItem, false, 30_000, NOW);
    expect(cards).toHaveLength(1);
    const card = cards[0]!;
    expect(card.id).toBe(`gdb.session#${sessionItem.id}`);
    if (card.kind !== "gdb-session") throw new Error("kind");
    expect(card.kc).toBe(sessionKc(sessionItem.bug));
    expect(card.item).toEqual(sessionItem);
    expect(card.label).toBe(sessionItem.title);
  });

  it("session review skips a solved session without a card", () => {
    const store = memoryStore();
    expect(recordGdbSessionReview(store, sessionItem, true, 30_000, NOW)).toEqual([]);
  });

  it("session review grades an existing card with the session result", () => {
    const store = memoryStore();
    recordGdbSessionReview(store, sessionItem, false, 30_000, NOW);
    const cards = recordGdbSessionReview(store, sessionItem, true, 30_000, NOW + 60_000);
    expect(cards).toHaveLength(1);
    expect(cards[0]!.card.reps).toBe(1);
    expect(cards[0]!.card.lapses).toBe(0);
  });

  it("loadReviewCards drops a gdb card without its literal item", () => {
    const store = memoryStore();
    recordGdbSessionReview(store, sessionItem, false, 30_000, NOW);
    const [stored] = JSON.parse(store.getItem(REVIEW_CARDS_KEY) ?? "[]") as Record<
      string,
      unknown
    >[];
    store.setItem(REVIEW_CARDS_KEY, JSON.stringify([{ ...stored, item: undefined }]));
    expect(loadReviewCards(store)).toEqual([]);
  });
});
