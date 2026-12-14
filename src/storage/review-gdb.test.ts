import { describe, expect, it, vi } from "vitest";
import { sessionKc, SESSION_ITEMS } from "../gdb/bugs";
import { GDB_CMD_KINDS, generateCommandItem } from "../gdb/cmd-drill";
import { GDB_OUT_KINDS, GDB_OUT_LEVELS, generateOutputItem } from "../gdb/out-drill";
import type { GdbOutItemResult } from "../gdb/out-round";
import type { GdbItemResult } from "../gdb/round";
import type { TrainingEvent } from "../stats/event";
import { newCard } from "../stats/fsrs";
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
    expect(card.label).toBe(outItem.command);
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

describe("gdb-out label migration (T127 AC-2)", () => {
  /** A literal stored output card, as T28 shaped it: the label carries the answer. */
  function oldDeck(label: string, item: object = { command: outItem.command }): string {
    const card = {
      id: "gdb.out#9#0",
      kind: "gdb-out",
      kc: outItem.kc,
      item,
      label,
      card: newCard(NOW),
    };
    return JSON.stringify([card]);
  }

  function storeWith(deck: string) {
    const store = memoryStore();
    store.setItem(REVIEW_CARDS_KEY, deck);
    return store;
  }

  it.each([
    ["the canonical value", `${outItem.command} → ${outItem.canonical}`],
    ["a value with an arrow", `${outItem.command} → a → b`],
    ["an already clean label", outItem.command],
  ])("loadReviewCards with %s shows and stores only the command", (_name, label) => {
    const store = storeWith(oldDeck(label));

    const cards = loadReviewCards(store);

    expect(cards).toMatchObject([
      { kind: "gdb-out", label: outItem.command, item: { command: outItem.command } },
    ]);
    expect(JSON.parse(store.getItem(REVIEW_CARDS_KEY) ?? "[]")).toEqual(cards);
  });

  it("loadReviewCards leaves the labels of the other kinds untouched", () => {
    const store = memoryStore();
    recordGdbCommandReview(store, [{ result: cmdResult({ ok: false }), item: cmdItem }], [], NOW);
    recordGdbSessionReview(store, sessionItem, false, 30_000, NOW);
    const [old] = JSON.parse(oldDeck(`${outItem.command} → 1`)) as object[];
    const others = JSON.parse(store.getItem(REVIEW_CARDS_KEY) ?? "[]") as object[];
    store.setItem(REVIEW_CARDS_KEY, JSON.stringify([...others, old]));

    const cards = loadReviewCards(store);

    expect(cards.map((c) => (c.kind === "calc" ? c.prompt : c.label))).toEqual([
      cmdItem.prompt,
      sessionItem.title,
      outItem.command,
    ]);
  });

  it("loadReviewCards on a migrated deck does not write again", () => {
    const store = storeWith(oldDeck(`${outItem.command} → ${outItem.canonical}`));
    const first = loadReviewCards(store);
    const setItem = vi.spyOn(store, "setItem");

    const second = loadReviewCards(store);

    expect(second).toEqual(first);
    expect(second.map((c) => (c.kind === "gdb-out" ? c.label : null))).toEqual([outItem.command]);
    expect(setItem).not.toHaveBeenCalled();
  });

  it("loadReviewCards keeps the label of an output card without a command", () => {
    const store = storeWith(oldDeck("antigo", {}));
    const setItem = vi.spyOn(store, "setItem");

    const cards = loadReviewCards(store);

    expect(cards).toMatchObject([{ kind: "gdb-out", label: "antigo" }]);
    expect(setItem).not.toHaveBeenCalled();
  });
});

describe("gdb-out persistence and tagged JSON (T128 AC-1)", () => {
  it("recordGdbOutputReview writes valid JSON that loadReviewCards restores identically", () => {
    const store = memoryStore();
    const item = generateOutputItem(17, 0, 3, ["ponteiro"]);
    const saved = recordGdbOutputReview(
      store,
      [
        {
          result: {
            index: item.index,
            seed: item.seed,
            level: item.level,
            kind: item.kind,
            kc: item.kc,
            command: item.command,
            canonical: item.canonical,
            typed: "0x0",
            ok: false,
            skipped: false,
            reason: "",
            timeMs: 1000,
          },
          item,
        },
      ],
      NOW,
    );

    const raw = store.getItem(REVIEW_CARDS_KEY);
    expect(raw).not.toBeNull();
    expect(() => JSON.parse(raw!) as unknown).not.toThrow();

    const loaded = loadReviewCards(store);
    expect(loaded).toEqual(saved);
  });

  it("loadReviewCards keeps backward compatibility with legacy untagged JSON and malformed entries", () => {
    const store = memoryStore({
      [REVIEW_CARDS_KEY]: JSON.stringify([
        {
          id: "gdb.cmd#7#0",
          kind: "gdb-cmd",
          kc: cmdItem.kc,
          item: cmdItem,
          label: cmdItem.prompt,
          card: newCard(NOW),
        },
        {
          id: "gdb.out#invalid-tag",
          kind: "gdb-out",
          kc: outItem.kc,
          item: { command: outItem.command, extra: { __t: "bigint", v: "not-a-bigint" } },
          label: outItem.command,
          card: newCard(NOW),
        },
      ]),
    });

    const cards = loadReviewCards(store);
    expect(cards).toHaveLength(2);
    expect(cards[0]).toMatchObject({ id: "gdb.cmd#7#0", kind: "gdb-cmd" });
    expect(cards[1]).toMatchObject({
      id: "gdb.out#invalid-tag",
      kind: "gdb-out",
      item: { command: outItem.command, extra: { __t: "bigint", v: "not-a-bigint" } },
    });
  });

  it("loadReviewCards returns empty array when stored JSON is corrupt", () => {
    const store = memoryStore({ [REVIEW_CARDS_KEY]: "{not valid json" });
    expect(loadReviewCards(store)).toEqual([]);
  });

  it("saveReviewCards and loadReviewCards preserve shared Map, Array and cyclic StructType references", () => {
    const sharedArray = [{ field: "x" }];
    const sharedMap = new Map<string, unknown>([["n", 42n]]);
    const store = memoryStore({
      [REVIEW_CARDS_KEY]: "[]",
    });
    const cyclicItem = generateOutputItem(17, 0, 3, ["ponteiro"]);
    const deck = recordGdbOutputReview(
      store,
      [{ result: outResult({ ok: false }), item: cyclicItem }],
      NOW,
    );
    const card = deck[0]!;
    if (card.kind !== "gdb-out") throw new Error("kind");

    const customItem = {
      ...card.item,
      extraA: sharedArray,
      extraB: sharedArray,
      mapA: sharedMap,
      mapB: sharedMap,
    };
    const store2 = memoryStore();
    recordGdbOutputReview(store2, [{ result: outResult({ ok: false }), item: customItem }], NOW);
    const [reloaded] = loadReviewCards(store2);
    expect(reloaded).toBeDefined();
    if (reloaded === undefined || reloaded.kind !== "gdb-out") throw new Error("kind");
    const loadedExtra = reloaded.item as unknown as {
      extraA: unknown[];
      extraB: unknown[];
      mapA: Map<string, unknown>;
      mapB: Map<string, unknown>;
    };
    expect(loadedExtra.extraA).toBe(loadedExtra.extraB);
    expect(loadedExtra.mapA).toBe(loadedExtra.mapB);
    expect(loadedExtra.mapA.get("n")).toBe(42n);
  });
});
