// @vitest-environment jsdom
// Bug: GdbOutputItem carries BigInt and MemoryState Map/Uint8Array values, so JSON.stringify threw
// TypeError inside tryWriteJson and recordGdbOutputReview dropped the entire deck; a missed GDB
// Output card must persist and reload intact so Revisar can open and check it.
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { GDB_CMD_KINDS, generateCommandItem } from "../../src/gdb/cmd-drill";
import { evalGdbCommand } from "../../src/gdb/format";
import {
  GDB_OUT_KINDS,
  GDB_OUT_LEVELS,
  generateOutputItem,
  type GdbOutputItem,
} from "../../src/gdb/out-drill";
import type { GdbOutItemResult } from "../../src/gdb/out-round";
import type { GdbItemResult } from "../../src/gdb/round";
import { memoryStore } from "../../src/storage/history";
import {
  loadReviewCards,
  recordGdbCommandReview,
  recordGdbOutputReview,
  REVIEW_CARDS_KEY,
} from "../../src/storage/review";
import { GdbReviewCard } from "../../src/ui/gdb/ReviewCard";

const NOW = 1_800_000_000_000;

function wrongOutResult(item: GdbOutputItem): GdbOutItemResult {
  return {
    index: item.index,
    seed: item.seed,
    level: item.level,
    kind: item.kind,
    kc: item.kc,
    command: item.command,
    canonical: item.canonical,
    typed: "errado",
    ok: false,
    skipped: false,
    reason: "",
    timeMs: 1200,
  };
}

afterEach(() => {
  cleanup();
});

describe("regression T128 gdb-out-card-persist", () => {
  it("persists a missed gdb-out card and reloads it with MemoryState intact", () => {
    const store = memoryStore();
    const item = generateOutputItem(9, 0, GDB_OUT_LEVELS[0]!, GDB_OUT_KINDS);

    const saved = recordGdbOutputReview(store, [{ result: wrongOutResult(item), item }], NOW);
    const loaded = loadReviewCards(store);

    expect(store.getItem(REVIEW_CARDS_KEY)).not.toBeNull();
    expect(loaded).toHaveLength(1);
    expect(loaded).toEqual(saved);
    const card = loaded[0]!;
    expect(card.kind).toBe("gdb-out");
    if (card.kind !== "gdb-out") throw new Error("kind");
    expect(typeof card.item.state.baseAddr).toBe("bigint");
    expect(card.item.state.bytes).toBeInstanceOf(Uint8Array);
    expect(card.item.state.vars).toBeInstanceOf(Map);
    expect(card.item.state.types).toBeInstanceOf(Map);
    expect(evalGdbCommand(card.item.command, card.item.state)).toMatchObject({
      ok: true,
      output: item.canonical,
    });
  });

  it("persists gdb-out cards across all levels and kinds without losing existing deck cards", () => {
    const store = memoryStore();
    const cmdItem = generateCommandItem(7, 0, GDB_CMD_KINDS);
    const cmdResult: GdbItemResult = {
      index: cmdItem.index,
      seed: cmdItem.seed,
      kind: cmdItem.kind,
      kc: cmdItem.kc,
      prompt: cmdItem.prompt,
      canonical: cmdItem.canonical,
      typed: "nope",
      ok: false,
      skipped: false,
      reason: "",
      timeMs: 1000,
    };
    recordGdbCommandReview(store, [{ result: cmdResult, item: cmdItem }], [], NOW);

    const entries = GDB_OUT_LEVELS.flatMap((level, li) =>
      GDB_OUT_KINDS.map((kind, ki) => {
        const item = generateOutputItem(100 + li * 20 + ki, ki, level, [kind]);
        return { result: wrongOutResult(item), item };
      }),
    );

    const saved = recordGdbOutputReview(store, entries, NOW + 1000);
    const loaded = loadReviewCards(store);

    expect(loaded).toHaveLength(1 + entries.length);
    expect(loaded[0]!.kind).toBe("gdb-cmd");
    expect(loaded).toEqual(saved);
  });

  it("reloaded gdb-out card opens and grades correctly in Revisar", () => {
    const store = memoryStore();
    const item = generateOutputItem(42, 0, 2, ["struct"]);
    recordGdbOutputReview(store, [{ result: wrongOutResult(item), item }], NOW);

    const [card] = loadReviewCards(store);
    expect(card).toBeDefined();
    if (card === undefined || card.kind !== "gdb-out") throw new Error("missing gdb-out card");

    const onMark = vi.fn();
    render(createElement(GdbReviewCard, { card, onMark }));

    expect(screen.getByTestId("gdb-review-label").textContent).toBe(item.command);
    fireEvent.click(screen.getByRole("button", { name: "Abrir" }));
    const input = screen.getByLabelText("Resposta do cartão");
    fireEvent.change(input, { target: { value: item.canonical } });
    fireEvent.keyDown(input, { key: "Enter" });
    fireEvent.click(screen.getByRole("button", { name: "Concluir" }));

    expect(onMark).toHaveBeenCalledWith(card.id, 3);
  });
});
