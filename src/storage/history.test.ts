import { describe, expect, it } from "vitest";
import { ALL_ARITHMETIC, DEFAULT_ARITHMETIC } from "../gen/arithmetic";
import { arithmetic } from "../gen/arithmetic";
import { ALL_FACTORING, DEFAULT_FACTORING, factoring } from "../gen/factoring";
import {
  ALL_MODES,
  appendSession,
  DEFAULT_SETTINGS,
  effectiveModeParams,
  HISTORY_KEY,
  isAllMode,
  loadHistory,
  loadSettings,
  MAX_SESSIONS,
  memoryStore,
  saveSettings,
  SETTINGS_KEY,
  type KeyValueStore,
  type SessionRecord,
  type StoredSettings,
} from "./history";
import { DIVISION_KINDS } from "../gen/division";
import { DEFAULT_ESTIMATION, ESTIMATION_KINDS } from "../gen/estimation";
import { DEFAULT_SUMS } from "../gen/sums";
import { MODE_IDS, MODES } from "../modes";

function record(finishedAt: number): SessionRecord {
  const problem = arithmetic.generate(finishedAt, DEFAULT_ARITHMETIC);
  return {
    version: 1,
    mode: "arithmetic",
    finishedAt,
    durationMs: 120_000,
    seed: finishedAt,
    params: DEFAULT_ARITHMETIC,
    log: [{ problem, outcome: "correct", timeMs: 1234, corrections: 1 }],
  };
}

const throwingStore: KeyValueStore = {
  getItem: () => {
    throw new Error("blocked");
  },
  setItem: () => {
    throw new Error("quota");
  },
};

describe("history", () => {
  it("empty store has no sessions", () => {
    expect(loadHistory(memoryStore())).toEqual([]);
  });

  it("appended sessions load back in order", () => {
    const store = memoryStore();
    appendSession(store, record(1));
    appendSession(store, record(2));
    expect(loadHistory(store)).toEqual([record(1), record(2)]);
  });

  it("corrupt JSON loads as empty and is replaced on append", () => {
    const store = memoryStore({ [HISTORY_KEY]: "{not json" });
    expect(loadHistory(store)).toEqual([]);
    appendSession(store, record(1));
    expect(loadHistory(store)).toEqual([record(1)]);
  });

  it("non-array JSON loads as empty", () => {
    expect(loadHistory(memoryStore({ [HISTORY_KEY]: '{"a":1}' }))).toEqual([]);
  });

  it("keeps only the last MAX_SESSIONS sessions", () => {
    const store = memoryStore();
    for (let i = 0; i < MAX_SESSIONS + 3; i++) appendSession(store, record(i));
    const history = loadHistory(store);
    expect(history).toHaveLength(MAX_SESSIONS);
    expect(history[0]?.finishedAt).toBe(3);
  });

  it("factoring sessions keep their mode", () => {
    const store = memoryStore();
    const problem = factoring.generate(1, DEFAULT_FACTORING);
    const session: SessionRecord = {
      version: 1,
      mode: "factoring",
      finishedAt: 1,
      durationMs: 60_000,
      seed: 1,
      params: DEFAULT_FACTORING,
      log: [{ problem, outcome: "skipped", timeMs: 900, corrections: 0 }],
    };
    appendSession(store, session);
    expect(loadHistory(store)).toEqual([session]);
  });

  it("a store that throws does not break loading or saving", () => {
    expect(loadHistory(throwingStore)).toEqual([]);
    expect(() => {
      appendSession(throwingStore, record(1));
    }).not.toThrow();
  });
});

describe("settings", () => {
  // T02 (AC-7) added `mode` and `factoring`; T04 (AC-3) added `division` and
  // made each mode's defaults come from the mode registry.
  it("defaults to arithmetic for 120 s, with each mode's registry defaults", () => {
    expect(DEFAULT_SETTINGS.mode).toBe("arithmetic");
    expect(DEFAULT_SETTINGS.durationS).toBe(120);
    expect(DEFAULT_SETTINGS.arithmetic).toEqual(DEFAULT_ARITHMETIC);
    expect(DEFAULT_SETTINGS.factoring).toEqual({ levels: [1] });
    expect(DEFAULT_SETTINGS.division).toEqual({ kinds: DIVISION_KINDS });
    for (const id of MODE_IDS) expect(DEFAULT_SETTINGS[id]).toEqual(MODES[id].defaults);
    expect(loadSettings(memoryStore())).toEqual(DEFAULT_SETTINGS);
  });

  it("round-trips saved settings", () => {
    const store = memoryStore();
    const settings: StoredSettings = {
      ...DEFAULT_SETTINGS,
      mode: "division",
      arithmetic: { ...DEFAULT_ARITHMETIC, operations: ["mul"] },
      factoring: { levels: [2, 4] },
      division: { kinds: ["floor", "ceil"] },
      durationS: 30,
    };
    saveSettings(store, settings);
    expect(loadSettings(store)).toEqual(settings);
  });

  it("loaded settings keep the review mode but never review items", () => {
    const store = memoryStore();
    const item = { mode: "division", seed: 1, params: { kinds: ["floor"] } };
    saveSettings(store, { ...DEFAULT_SETTINGS, mode: "review", review: { items: [item] } });
    expect(loadSettings(store)).toEqual({ ...DEFAULT_SETTINGS, mode: "review" });
    expect(DEFAULT_SETTINGS.review).toEqual({ items: [] });
  });

  it("settings saved by T01 load with defaults for the new fields", () => {
    const arithmetic = { ...DEFAULT_ARITHMETIC, operations: ["add" as const] };
    const store = memoryStore({ [SETTINGS_KEY]: JSON.stringify({ arithmetic, durationS: 60 }) });
    expect(loadSettings(store)).toEqual({ ...DEFAULT_SETTINGS, arithmetic, durationS: 60 });
  });

  it("settings saved by T02 load with the default division kinds", () => {
    const saved = {
      mode: "factoring",
      arithmetic: DEFAULT_ARITHMETIC,
      factoring: { levels: [3] },
      durationS: 30,
    };
    const store = memoryStore({ [SETTINGS_KEY]: JSON.stringify(saved) });
    expect(loadSettings(store)).toEqual({
      ...DEFAULT_SETTINGS,
      ...saved,
      factoring: { levels: [3] },
    });
  });

  it("settings saved before T07 load with the default estimation kinds", () => {
    const saved = { mode: "division", division: { kinds: ["floor"] }, durationS: 60 };
    const loaded = loadSettings(memoryStore({ [SETTINGS_KEY]: JSON.stringify(saved) }));
    expect(loaded.estimation).toEqual({ kinds: ESTIMATION_KINDS });
    expect(loaded.division).toEqual({ kinds: ["floor"] });
  });

  it("estimation settings round-trip and invalid kinds fall back to the defaults", () => {
    const store = memoryStore();
    const settings: StoredSettings = {
      ...DEFAULT_SETTINGS,
      mode: "estimation",
      estimation: { kinds: ["overflow"] },
    };
    saveSettings(store, settings);
    expect(loadSettings(store)).toEqual(settings);
    const bad = { mode: "estimation", estimation: { kinds: ["guess"] }, durationS: 60 };
    expect(loadSettings(memoryStore({ [SETTINGS_KEY]: JSON.stringify(bad) }))).toEqual(
      DEFAULT_SETTINGS,
    );
  });

  it("settings saved by T05 load with the default sums kinds", () => {
    const saved = { mode: "algebra", algebra: { kinds: ["expand"] }, durationS: 30 };
    const store = memoryStore({ [SETTINGS_KEY]: JSON.stringify(saved) });
    expect(loadSettings(store).sums).toEqual({ kinds: ["sum", "loop"] });
  });

  it("sums settings round-trip and invalid ones fall back to the defaults", () => {
    const store = memoryStore();
    saveSettings(store, { ...DEFAULT_SETTINGS, mode: "sums", sums: { kinds: ["loop"] } });
    expect(loadSettings(store).mode).toBe("sums");
    expect(loadSettings(store).sums).toEqual({ kinds: ["loop"] });
    const bad = memoryStore({
      [SETTINGS_KEY]: JSON.stringify({ sums: { kinds: ["pow"] }, durationS: 30 }),
    });
    expect(loadSettings(bad).sums).toEqual({ kinds: ["sum", "loop"] });
  });

  it("settings saved before T09 load with the default primes limit", () => {
    const saved = { mode: "sums", sums: { kinds: ["loop"] }, durationS: 30 };
    const loaded = loadSettings(memoryStore({ [SETTINGS_KEY]: JSON.stringify(saved) }));
    expect(loaded.primes).toEqual({ limit: 1000 });
    expect(loaded.sums).toEqual({ kinds: ["loop"] });
  });

  it("primes settings round-trip and an invalid limit falls back to the defaults", () => {
    const store = memoryStore();
    const settings: StoredSettings = {
      ...DEFAULT_SETTINGS,
      mode: "primes",
      primes: { limit: 100 },
    };
    saveSettings(store, settings);
    expect(loadSettings(store)).toEqual(settings);
    const bad = { mode: "primes", primes: { limit: 12 }, durationS: 60 };
    expect(loadSettings(memoryStore({ [SETTINGS_KEY]: JSON.stringify(bad) }))).toEqual(
      DEFAULT_SETTINGS,
    );
  });

  it("settings saved before T170 load with every absolute value kind", () => {
    const saved = { mode: "primes", primes: { limit: 100 }, durationS: 30 };
    const loaded = loadSettings(memoryStore({ [SETTINGS_KEY]: JSON.stringify(saved) }));
    expect(loaded.absolute).toEqual({
      kinds: ["distance", "solve", "count", "min-sum", "manhattan"],
    });
    expect(loaded.primes).toEqual({ limit: 100 });
  });

  it("absolute settings round-trip and an invalid kind falls back to the defaults", () => {
    const store = memoryStore();
    const settings: StoredSettings = {
      ...DEFAULT_SETTINGS,
      mode: "absolute",
      absolute: { kinds: ["count", "manhattan"] },
    };
    saveSettings(store, settings);
    expect(loadSettings(store)).toEqual(settings);
    const bad = { mode: "absolute", absolute: { kinds: ["pow"] }, durationS: 60 };
    expect(loadSettings(memoryStore({ [SETTINGS_KEY]: JSON.stringify(bad) }))).toEqual(
      DEFAULT_SETTINGS,
    );
  });

  it("invalid division kinds fall back to the defaults", () => {
    const saved = { arithmetic: DEFAULT_ARITHMETIC, division: { kinds: ["pow"] }, durationS: 60 };
    expect(loadSettings(memoryStore({ [SETTINGS_KEY]: JSON.stringify(saved) }))).toEqual(
      DEFAULT_SETTINGS,
    );
  });

  it("an unknown mode or invalid levels fall back to the defaults", () => {
    const base = { arithmetic: DEFAULT_ARITHMETIC, durationS: 60 };
    expect(
      loadSettings(memoryStore({ [SETTINGS_KEY]: JSON.stringify({ ...base, mode: "chess" }) })),
    ).toEqual(DEFAULT_SETTINGS);
    expect(
      loadSettings(
        memoryStore({ [SETTINGS_KEY]: JSON.stringify({ ...base, factoring: { levels: [] } }) }),
      ),
    ).toEqual(DEFAULT_SETTINGS);
  });

  it("invalid stored settings fall back to the defaults", () => {
    expect(loadSettings(memoryStore({ [SETTINGS_KEY]: "nope" }))).toEqual(DEFAULT_SETTINGS);
    expect(
      loadSettings(
        memoryStore({
          [SETTINGS_KEY]: JSON.stringify({ arithmetic: DEFAULT_ARITHMETIC, durationS: 45 }),
        }),
      ),
    ).toEqual(DEFAULT_SETTINGS);
    expect(
      loadSettings(
        memoryStore({
          [SETTINGS_KEY]: JSON.stringify({ arithmetic: { operations: [] }, durationS: 60 }),
        }),
      ),
    ).toEqual(DEFAULT_SETTINGS);
  });

  it("a store that throws gives the defaults and saving does not throw", () => {
    expect(loadSettings(throwingStore)).toEqual(DEFAULT_SETTINGS);
    expect(() => {
      saveSettings(throwingStore, DEFAULT_SETTINGS);
    }).not.toThrow();
  });

  it("DEFAULT_SETTINGS.all is false for the four modes, loadSettings preserves legacy JSON, and effectiveModeParams resolves Todos (T94 AC-1, AC-4)", () => {
    expect(ALL_MODES).toEqual(["arithmetic", "factoring", "estimation", "sums"]);
    expect(isAllMode("arithmetic")).toBe(true);
    expect(isAllMode("division")).toBe(false);
    expect(DEFAULT_SETTINGS.all).toEqual({
      arithmetic: false,
      factoring: false,
      estimation: false,
      sums: false,
    });

    // Legacy JSON without `all` loads with all=false.
    const legacy = {
      mode: "arithmetic",
      durationS: 60,
      arithmetic: { ...DEFAULT_ARITHMETIC, operations: ["add"] },
    };
    const loadedLegacy = loadSettings(memoryStore({ [SETTINGS_KEY]: JSON.stringify(legacy) }));
    expect(loadedLegacy.all).toEqual(DEFAULT_SETTINGS.all);

    // Saved `all` flags round-trip; invalid entries fall back to false.
    const store = memoryStore();
    const withAll: StoredSettings = {
      ...DEFAULT_SETTINGS,
      all: { arithmetic: true, factoring: true, estimation: false, sums: true },
    };
    saveSettings(store, withAll);
    expect(loadSettings(store).all).toEqual(withAll.all);
    const badAll = loadSettings(
      memoryStore({
        [SETTINGS_KEY]: JSON.stringify({
          mode: "arithmetic",
          durationS: 60,
          all: { arithmetic: "yes", factoring: true },
        }),
      }),
    );
    expect(badAll.all).toEqual({
      arithmetic: false,
      factoring: true,
      estimation: false,
      sums: false,
    });

    // effectiveModeParams returns fixed Todos params when all[mode] is true, and stored params when false.
    const custom: StoredSettings = {
      ...DEFAULT_SETTINGS,
      arithmetic: { ...DEFAULT_ARITHMETIC, operations: ["sub"] },
      factoring: { levels: [2] },
      estimation: { kinds: ["overflow"] },
      sums: { kinds: ["loop"] },
      all: { arithmetic: true, factoring: true, estimation: true, sums: true },
    };
    expect(effectiveModeParams(custom, "arithmetic")).toEqual(ALL_ARITHMETIC);
    expect(effectiveModeParams(custom, "factoring")).toEqual(ALL_FACTORING);
    expect(effectiveModeParams(custom, "estimation")).toEqual(DEFAULT_ESTIMATION);
    expect(effectiveModeParams(custom, "sums")).toEqual(DEFAULT_SUMS);
    expect(effectiveModeParams(custom, "division")).toEqual(custom.division);

    const manual: StoredSettings = {
      ...custom,
      all: { arithmetic: false, factoring: false, estimation: false, sums: false },
    };
    expect(effectiveModeParams(manual, "arithmetic")).toEqual(manual.arithmetic);
    expect(effectiveModeParams(manual, "factoring")).toEqual(manual.factoring);
    expect(effectiveModeParams(manual, "estimation")).toEqual(manual.estimation);
    expect(effectiveModeParams(manual, "sums")).toEqual(manual.sums);
  });
});
