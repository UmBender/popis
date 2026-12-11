// @vitest-environment jsdom
// Bug: the GDB Sessão drill stamped its `gdb.session` event with the
// monotonic clock (`performance.now()` in the app), dating it near 1970.
// The event time and the retention `now` must come from `clock.wallTime()`.
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import type { Clock } from "../../src/core/clock";
import { loadEvents, recordEvents } from "../../src/storage/events";
import { memoryStore, type KeyValueStore } from "../../src/storage/history";
import { SessionDrill } from "../../src/ui/gdb/SessionDrill";

const DAY = 86_400_000;
const WALL = Date.UTC(2026, 11, 10, 12);

/** Monotonic time starts near zero, wall time far from it. */
function splitClock(): Clock & { advance(ms: number): void } {
  let elapsed = 0;
  return {
    now: () => 500 + elapsed,
    wallTime: () => WALL + elapsed,
    advance(ms) {
      elapsed += ms;
    },
  };
}

function answerOneSession(store: KeyValueStore): void {
  const clock = splitClock();
  render(<SessionDrill clock={clock} store={store} newSeed={() => 1} onBack={() => {}} />);
  fireEvent.click(screen.getByRole("button", { name: "Começar" }));
  clock.advance(4_000);
  fireEvent.click(screen.getByRole("button", { name: "Responder" }));
}

const sessionEvents = (store: KeyValueStore) =>
  loadEvents(store).filter((e) => e.drill === "gdb.session");

describe("regression T124 gdb-session-event-time", () => {
  afterEach(cleanup);

  it("Sessão answered stamps the gdb.session event with wall time", () => {
    const store = memoryStore();

    answerOneSession(store);

    const events = sessionEvents(store);
    expect(events).toHaveLength(1);
    expect(events[0]!.at).toBe(WALL + 4_000);
    expect(events[0]!.timeMs).toBe(4_000);
  });

  it("Sessão answered applies retention from wall time", () => {
    const store = memoryStore();
    const old = WALL - 200 * DAY;
    recordEvents(
      store,
      [
        {
          at: old,
          drill: "gdb.session",
          config: "session",
          kc: "old",
          ok: true,
          timeMs: 1_000,
          extra: { seed: 7, i: 0, item: "old", bug: "off-by-one", commands: 1 },
        },
      ],
      old,
    );

    answerOneSession(store);

    expect(sessionEvents(store).map((e) => e.at)).not.toContain(old);
  });
});
