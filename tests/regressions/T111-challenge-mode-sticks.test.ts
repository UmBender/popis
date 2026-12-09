// @vitest-environment jsdom
// Bug: the app stayed in challenge mode after a challenge round was abandoned
// with Esc, or replayed or left from the drill's own result. Both should go back
// to normal training: saved settings, a fresh seed and no challenge block.
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { challengeChecksum } from "../../src/challenge/checksum";
import { encodeChallenge } from "../../src/challenge/codec";
import { defaultChallengeConfig } from "../../src/challenge/drills";
import type { ChallengeDrillId } from "../../src/challenge/types";
import { manualClock, type ManualClock } from "../../src/core/clock";
import { loadGdbSettings } from "../../src/storage/gdb";
import { memoryStore, type KeyValueStore } from "../../src/storage/history";
import { loadRegexResults, loadRegexSettings, saveRegexSettings } from "../../src/storage/regex";
import { App } from "../../src/ui/App";

const CHALLENGE_SEED = 7;
const FRESH_SEED = 5;

let clock: ManualClock;

beforeEach(() => {
  vi.useFakeTimers();
  clock = manualClock(Date.UTC(2026, 11, 8, 12, 0, 0));
});

afterEach(() => {
  cleanup();
  window.history.replaceState(null, "", window.location.pathname);
  vi.useRealTimers();
});

function startChallenge(drill: ChallengeDrillId, store: KeyValueStore = memoryStore()) {
  const config = defaultChallengeConfig(drill);
  window.location.hash = encodeChallenge({
    v: 1,
    drill,
    config,
    seed: CHALLENGE_SEED,
    checksum: challengeChecksum(drill, config, CHALLENGE_SEED),
  });
  render(createElement(App, { clock, store, newSeed: () => FRESH_SEED }));
  fireEvent.click(screen.getByRole("button", { name: "Começar desafio" }));
  return store;
}

function advance(ms: number) {
  act(() => {
    clock.advance(ms);
    vi.advanceTimersByTime(ms);
  });
}

function press(key: string, target: Element | Window = window) {
  fireEvent.keyDown(target, { key });
}

function challengeBlock() {
  return screen.queryByRole("region", { name: "Resultado do desafio" });
}

function skipRegexRound() {
  for (let i = 0; i < 5; i++) {
    fireEvent.click(screen.getByRole("button", { name: "Pular" }));
    fireEvent.click(screen.getByRole("button", { name: "Próximo" }));
  }
}

/** A regex challenge (level 1) played to its end by someone whose saved level is 3. */
function finishRegexChallenge() {
  const store = memoryStore();
  saveRegexSettings(store, { ...loadRegexSettings(store), level: 3 });
  startChallenge("regex-practice", store);
  skipRegexRound();
  expect(challengeBlock()).not.toBeNull();
  return store;
}

function expectNormalRegexReplay(store: KeyValueStore) {
  expect(challengeBlock()).toBeNull();
  skipRegexRound();
  expect(challengeBlock()).toBeNull();
  expect(loadRegexResults(store).at(-1)).toMatchObject({ seed: FRESH_SEED, level: 3 });
}

describe("regression T111 challenge-mode-sticks", () => {
  it("Esc in a GDB challenge round returns to settings that are saved", () => {
    const store = startChallenge("gdb-commands");

    press("Escape", screen.getByRole("textbox", { name: "Comando gdb" }));
    fireEvent.click(screen.getByRole("radio", { name: /^3 ·/ }));

    expect(loadGdbSettings(store).level).toBe(3);
    expect(screen.getByRole("button", { name: "Desafiar" })).toBeTruthy();
  });

  it("Esc in a GDB challenge round makes the next round use a fresh seed", () => {
    startChallenge("gdb-commands");

    press("Escape", screen.getByRole("textbox", { name: "Comando gdb" }));
    fireEvent.click(screen.getByRole("button", { name: /^Começar/ }));
    fireEvent.change(screen.getByRole("textbox", { name: "Comando gdb" }), {
      target: { value: "x" },
    });
    advance(60_000);

    expect(screen.getByText(`seed ${String(FRESH_SEED)}`)).toBeTruthy();
    expect(challengeBlock()).toBeNull();
  });

  it("Esc in a Cálculo challenge round returns to normal settings", () => {
    startChallenge("arithmetic");

    press("Escape", screen.getByRole("textbox", { name: "Resposta" }));

    expect(screen.getByRole("button", { name: "Desafiar" })).toBeTruthy();
  });

  it("Enter on the drill's challenge result plays a normal round", () => {
    const store = finishRegexChallenge();

    press("Enter");

    expectNormalRegexReplay(store);
  });

  it("the drill's own Jogar de novo plays a normal round", () => {
    const store = finishRegexChallenge();
    const block = challengeBlock()!;
    const own = screen
      .getAllByRole("button", { name: /Jogar de novo/ })
      .find((button) => !block.contains(button))!;

    fireEvent.click(own);

    expectNormalRegexReplay(store);
  });

  it("Esc on the drill's challenge result returns to the saved settings", () => {
    finishRegexChallenge();

    press("Escape");

    expect(challengeBlock()).toBeNull();
    expect(screen.getByRole("button", { name: "Desafiar" })).toBeTruthy();
    expect((screen.getByRole("radio", { name: /^3/ }) as HTMLInputElement).checked).toBe(true);
  });

  it("Esc on a Cálculo challenge result returns to settings without the challenge", () => {
    startChallenge("arithmetic");
    fireEvent.change(screen.getByRole("textbox", { name: "Resposta" }), { target: { value: "0" } });
    advance(120_000);

    press("Escape");

    expect(challengeBlock()).toBeNull();
    expect(screen.getByRole("button", { name: "Desafiar" })).toBeTruthy();
  });

  it("Enter on a Cálculo challenge result plays a round with a fresh seed", () => {
    startChallenge("arithmetic");
    advance(120_000);

    press("Enter");
    advance(120_000);

    expect(screen.getByTestId("results-seed").textContent).toBe(`seed ${String(FRESH_SEED)}`);
    expect(
      within(screen.getByRole("main")).queryByRole("region", { name: "Resultado do desafio" }),
    ).toBeNull();
  });
});
