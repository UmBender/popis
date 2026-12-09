// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { challengeChecksum } from "../../challenge/checksum";
import { decodeChallenge, encodeChallenge } from "../../challenge/codec";
import { CHALLENGE_DRILLS, type Challenge } from "../../challenge/types";
import { manualClock, type ManualClock } from "../../core/clock";
import type { JsonValue } from "../../core/problem";
import { DEFAULT_ARITHMETIC, type ArithmeticSettings } from "../../gen/arithmetic";
import {
  loadHistory,
  loadSettings,
  memoryStore,
  SETTINGS_KEY,
  type KeyValueStore,
} from "../../storage/history";
import { App } from "../App";
import { leaveHome, pickItem } from "../testing/leaveHome";

const SEED = 5;

/** Always "1 + 1". */
const ONE_PLUS_ONE: ArithmeticSettings = {
  ...DEFAULT_ARITHMETIC,
  operations: ["add"],
  addLeft: { min: 1, max: 1 },
  addRight: { min: 1, max: 1 },
};

const CONFIG = { ...ONE_PLUS_ONE, durationS: 60 } as unknown as JsonValue;

function challenge(extra: Partial<Challenge> = {}): Challenge {
  return {
    v: 1,
    drill: "arithmetic",
    config: CONFIG,
    seed: 7,
    checksum: challengeChecksum("arithmetic", CONFIG, 7),
    ...extra,
  };
}

let clock: ManualClock;
let writeText: ReturnType<typeof vi.fn<(text: string) => Promise<void>>>;

beforeEach(() => {
  vi.useFakeTimers();
  clock = manualClock(Date.UTC(2026, 11, 8, 12, 0, 0));
  writeText = vi.fn<(text: string) => Promise<void>>(() => Promise.resolve());
  Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
});

afterEach(() => {
  cleanup();
  window.history.replaceState(null, "", window.location.pathname);
  vi.useRealTimers();
});

function savedStore(): KeyValueStore {
  return memoryStore({
    [SETTINGS_KEY]: JSON.stringify({ arithmetic: DEFAULT_ARITHMETIC, durationS: 120 }),
  });
}

function open(hash: string, store: KeyValueStore = savedStore()) {
  window.location.hash = hash;
  render(<App clock={clock} store={store} newSeed={() => SEED} />);
  return store;
}

function advance(ms: number) {
  act(() => {
    clock.advance(ms);
    vi.advanceTimersByTime(ms);
  });
}

function playOneRound() {
  fireEvent.click(screen.getByRole("button", { name: "Começar desafio" }));
  expect(screen.getByTestId("prompt").textContent).toBe("1 + 1");
  fireEvent.change(screen.getByRole("textbox", { name: "Resposta" }), { target: { value: "2" } });
  advance(60_000);
}

describe("App challenge", () => {
  it.each(CHALLENGE_DRILLS)("every challenge drill shows a Desafiar button: %s", (drill) => {
    const store = memoryStore();
    render(<App clock={clock} store={store} newSeed={() => SEED} />);
    leaveHome(store);
    pickItem(drill);
    expect(screen.getByRole("button", { name: "Desafiar" })).toBeTruthy();
  });

  it("Desafiar opens the challenge panel and enters the lobby", () => {
    const store = memoryStore();
    render(<App clock={clock} store={store} newSeed={() => SEED} />);
    leaveHome(store);
    pickItem("arithmetic");
    fireEvent.click(screen.getByRole("button", { name: "Desafiar" }));
    expect(screen.getByRole("region", { name: "Desafio" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Copiar link" }));
    const link = writeText.mock.calls[0]?.[0] ?? "";
    const decoded = decodeChallenge(link.slice(link.indexOf("#")));
    expect(decoded).toMatchObject({ ok: true, challenge: { drill: "arithmetic", seed: SEED } });
    fireEvent.click(screen.getByRole("button", { name: "Entrar no desafio" }));
    expect(screen.getByRole("heading", { level: 1, name: "Desafio" })).toBeTruthy();
  });

  it("invalid challenge link warns and opens the app", () => {
    open("#challenge=***");
    expect(screen.getByRole("alert").textContent).toBe("Link de desafio inválido.");
    expect(screen.getByRole("heading", { level: 1, name: "Início" })).toBeTruthy();
    expect(window.location.hash).toBe("");
  });

  it("challenge hash is cleared and the lobby opens", () => {
    open(encodeChallenge(challenge({ author: "Ana" })));
    expect(window.location.hash).toBe("");
    expect(screen.getByRole("heading", { level: 1, name: "Desafio" })).toBeTruthy();
    expect(screen.getByText("Desafiante: Ana")).toBeTruthy();
    expect(screen.queryByTestId("prompt")).toBeNull();
  });

  it("challenge round ends with the challenge result", () => {
    open(encodeChallenge(challenge({ rival: { name: "Ana", score: 3, detail: "3/3" } })));
    playOneRound();
    const region = screen.getByRole("region", { name: "Resultado do desafio" });
    const table = within(region).getByRole("table", { name: "Comparação" });
    expect(table.textContent).toContain("Desafiante");
    expect(table.textContent).toContain("1/1");
    expect(table.textContent).toContain("Ana");
    fireEvent.click(within(region).getByRole("button", { name: "Desafiar com meu placar" }));
    const link = writeText.mock.calls.at(-1)?.[0] ?? "";
    expect(decodeChallenge(link.slice(link.indexOf("#")))).toEqual({
      ok: true,
      challenge: {
        ...challenge(),
        author: "Desafiante",
        rival: { name: "Desafiante", score: 1, detail: "1/1" },
      },
    });
  });

  it("challenge round keeps the saved settings and records history", () => {
    const store = open(encodeChallenge(challenge()));
    playOneRound();
    const saved = loadSettings(store);
    expect(saved.arithmetic).toEqual(DEFAULT_ARITHMETIC);
    expect(saved.durationS).toBe(120);
    expect(loadHistory(store)).toHaveLength(1);
  });

  it("Jogar de novo leaves challenge mode with a fresh seed", () => {
    open(encodeChallenge(challenge()));
    playOneRound();
    const region = screen.getByRole("region", { name: "Resultado do desafio" });
    fireEvent.click(within(region).getByRole("button", { name: "Jogar de novo" }));
    expect(screen.queryByRole("region", { name: "Resultado do desafio" })).toBeNull();
    advance(120_000);
    expect(screen.getByTestId("results-seed").textContent).toBe("seed 5");
    expect(screen.queryByRole("region", { name: "Resultado do desafio" })).toBeNull();
  });
});
