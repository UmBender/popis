import { describe, expect, it } from "vitest";
import type { TrainingEvent } from "../../stats/event";
import { daysText, trendText, weakestText, weekSummary } from "./summary";

const DAY = 86_400_000;
const NOW = 100 * DAY + 12 * 3_600_000;
const dayKey = (ms: number): string => String(Math.floor(ms / DAY));
const labelOfKc = (kc: string): string => `L:${kc}`;

let seed = 0;
function ev(
  at: number,
  ok: boolean,
  kc = "add",
  config = "arith|1",
  drill: TrainingEvent["drill"] = "calc",
): TrainingEvent {
  seed += 1;
  return { at, drill, config, kc, ok, timeMs: 1000, extra: { seed, i: 0 } };
}

/** `n` events at `at`, the first `hits` of them correct. */
function many(
  n: number,
  hits: number,
  at: number,
  kc = "add",
  config = "arith|1",
): TrainingEvent[] {
  return Array.from({ length: n }, (_, i) => ev(at, i < hits, kc, config));
}

function summary(events: readonly TrainingEvent[]) {
  return weekSummary({ events, now: NOW, dayKey, labelOfKc });
}

describe("weekSummary activeDays", () => {
  it("weekSummary without events counts zero days", () => {
    expect(summary([]).activeDays).toBe(0);
  });

  it("weekSummary counts distinct days among the last seven", () => {
    const events = [
      ev(NOW, true),
      ev(NOW - 1000, false),
      ev(NOW - 2 * DAY, true),
      ev(NOW - 6 * DAY, true),
    ];
    expect(summary(events).activeDays).toBe(3);
  });

  it("weekSummary ignores days older than seven and events after now", () => {
    const events = [ev(NOW - 7 * DAY, true), ev(NOW + DAY, true)];
    expect(summary(events).activeDays).toBe(0);
  });

  it("weekSummary with training every day counts seven", () => {
    const events = Array.from({ length: 10 }, (_, i) => ev(NOW - i * DAY, true));
    expect(summary(events).activeDays).toBe(7);
  });

  it("weekSummary returns 7 chronological day marks ending at now", () => {
    const events = [ev(NOW, true), ev(NOW - 6 * DAY, true), ev(NOW - 7 * DAY, true)];
    const result = weekSummary({
      events,
      now: NOW,
      dayKey,
      labelOfKc,
      weekdayLabel: (ms) => `d${dayKey(ms)}`,
    });
    expect(result.days).toEqual([
      { day: dayKey(NOW - 6 * DAY), label: `d${dayKey(NOW - 6 * DAY)}`, active: true },
      { day: dayKey(NOW - 5 * DAY), label: `d${dayKey(NOW - 5 * DAY)}`, active: false },
      { day: dayKey(NOW - 4 * DAY), label: `d${dayKey(NOW - 4 * DAY)}`, active: false },
      { day: dayKey(NOW - 3 * DAY), label: `d${dayKey(NOW - 3 * DAY)}`, active: false },
      { day: dayKey(NOW - 2 * DAY), label: `d${dayKey(NOW - 2 * DAY)}`, active: false },
      { day: dayKey(NOW - DAY), label: `d${dayKey(NOW - DAY)}`, active: false },
      { day: dayKey(NOW), label: `d${dayKey(NOW)}`, active: true },
    ]);
  });

  it("weekSummary formats default weekday labels in pt-BR without trailing dot", () => {
    const days = summary([]).days;
    expect(days).toHaveLength(7);
    for (const d of days) {
      expect(d.label.length).toBeGreaterThan(0);
      expect(d.label.endsWith(".")).toBe(false);
    }
  });
});

describe("weekSummary weakest", () => {
  it("weekSummary orders weakest skills by accuracy and keeps three", () => {
    const events = [
      ...many(5, 5, NOW, "a"),
      ...many(5, 1, NOW, "b"),
      ...many(5, 3, NOW, "c"),
      ...many(5, 2, NOW, "d"),
    ];
    expect(summary(events).weakest).toEqual(["L:b", "L:d", "L:c"]);
  });

  it("weekSummary breaks accuracy ties by skill id", () => {
    const events = [...many(5, 2, NOW, "z"), ...many(5, 2, NOW, "m")];
    expect(summary(events).weakest).toEqual(["L:m", "L:z"]);
  });

  it("weekSummary skips skills with fewer than five events", () => {
    const events = [...many(4, 0, NOW, "few"), ...many(5, 4, NOW, "ok")];
    expect(summary(events).weakest).toEqual(["L:ok"]);
  });

  it("weekSummary counts only events of the last seven days for weakest", () => {
    const events = [...many(5, 0, NOW - 7 * DAY, "old"), ...many(5, 0, NOW + 1, "future")];
    expect(summary(events).weakest).toEqual([]);
  });
});

describe("weekSummary trend", () => {
  it("weekSummary without a previous week has no trend", () => {
    expect(summary(many(10, 5, NOW)).trend).toBeNull();
  });

  it("weekSummary compares accuracy against the previous week", () => {
    const events = [...many(5, 4, NOW), ...many(5, 3, NOW - 8 * DAY)];
    expect(summary(events).trend).toBe(20);
  });

  it("weekSummary reports a negative trend when accuracy drops", () => {
    const events = [...many(10, 5, NOW), ...many(10, 8, NOW - 10 * DAY)];
    expect(summary(events).trend).toBe(-30);
  });

  it("weekSummary averages the change over configurations", () => {
    const events = [
      ...many(5, 5, NOW, "add", "arith|1"),
      ...many(5, 4, NOW - 8 * DAY, "add", "arith|1"),
      ...many(5, 2, NOW, "add", "arith|2"),
      ...many(5, 2, NOW - 8 * DAY, "add", "arith|2"),
    ];
    // (+20 + 0) / 2
    expect(summary(events).trend).toBe(10);
  });

  it("weekSummary never compares different configurations or levels", () => {
    const events = [
      ...many(5, 5, NOW, "add", "arith|2"),
      ...many(5, 0, NOW - 8 * DAY, "add", "arith|1"),
    ];
    expect(summary(events).trend).toBeNull();
  });

  it("weekSummary never compares different drills with the same config", () => {
    const current = many(5, 5, NOW, "add", "x");
    const previous = Array.from({ length: 5 }, () =>
      ev(NOW - 8 * DAY, false, "add", "x", "gdb.cmd"),
    );
    expect(summary([...current, ...previous]).trend).toBeNull();
  });

  it("weekSummary needs five events in each week for a trend", () => {
    const events = [...many(5, 5, NOW), ...many(4, 0, NOW - 8 * DAY)];
    expect(summary(events).trend).toBeNull();
  });

  it("weekSummary puts an event exactly seven days old in the previous week", () => {
    const events = [...many(5, 5, NOW), ...many(5, 0, NOW - 7 * DAY)];
    expect(summary(events).trend).toBe(100);
  });

  it("weekSummary ignores events older than fourteen days", () => {
    const events = [...many(5, 5, NOW), ...many(5, 0, NOW - 14 * DAY)];
    expect(summary(events).trend).toBeNull();
  });

  it("weekSummary rounds the trend to whole points", () => {
    // 2/3 - 1/2 = 0.1666… → 17
    const events = [...many(6, 4, NOW), ...many(6, 3, NOW - 8 * DAY)];
    expect(summary(events).trend).toBe(17);
  });

  it("weekSummary with equal accuracy reports zero, not minus zero", () => {
    const events = [...many(5, 0, NOW), ...many(5, 0, NOW - 8 * DAY)];
    expect(Object.is(summary(events).trend, 0)).toBe(true);
  });
});

describe("summary texts", () => {
  it("trendText with a gain shows a plus sign", () => {
    expect(trendText(8)).toBe("+8% contra a semana anterior");
  });

  it("trendText with a loss shows an ascii minus", () => {
    expect(trendText(-8)).toBe("-8% contra a semana anterior");
  });

  it("trendText with zero shows no sign", () => {
    expect(trendText(0)).toBe("0% contra a semana anterior");
  });

  it("trendText without a trend shows a neutral text", () => {
    expect(trendText(null)).toBe("Sem dados para comparar com a semana anterior");
  });

  it("weakestText joins the labels", () => {
    expect(weakestText(["a", "b"])).toBe("Mais fracas: a, b");
  });

  it("weakestText without skills shows a neutral text", () => {
    expect(weakestText([])).toBe("Mais fracas: poucos dados ainda");
  });

  it("daysText shows the active days out of seven", () => {
    expect(daysText(5)).toBe("5 de 7 dias com treino");
  });
});
