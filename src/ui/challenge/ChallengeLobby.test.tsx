// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { defaultChallengeConfig } from "../../challenge/drills";
import type { Challenge } from "../../challenge/types";
import { manualClock, type ManualClock } from "../../core/clock";
import { ChallengeLobby } from "./ChallengeLobby";

const NOON = Date.UTC(2026, 11, 8, 12, 0, 0);
const BASE: Challenge = {
  v: 1,
  drill: "arithmetic",
  config: defaultChallengeConfig("arithmetic"),
  seed: 5,
  checksum: 1,
};

let clock: ManualClock;

beforeEach(() => {
  vi.useFakeTimers();
  clock = manualClock(NOON);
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

function setup(challenge: Challenge, checksumOk = true) {
  const onStart = vi.fn<(delayS: number) => void>();
  const onCancel = vi.fn();
  render(
    <ChallengeLobby
      challenge={challenge}
      clock={clock}
      drillLabel="Aritmética"
      configLabel="2 min"
      durationMs={60_000}
      checksumOk={checksumOk}
      onStart={onStart}
      onCancel={onCancel}
    />,
  );
  return { onStart, onCancel };
}

describe("ChallengeLobby", () => {
  it("lobby counts down without revealing a question and starts on time", () => {
    const { onStart } = setup({ ...BASE, startAt: NOON + 125_000, author: "Ana" });
    expect(screen.getByRole("heading", { level: 1, name: "Desafio" })).toBeTruthy();
    expect(screen.getByText("Aritmética")).toBeTruthy();
    expect(screen.getByText("2 min")).toBeTruthy();
    expect(screen.getByText("Desafiante: Ana")).toBeTruthy();
    expect(screen.getByRole("timer").textContent).toContain("Começa em 2:05");
    expect(screen.queryByTestId("prompt")).toBeNull();
    expect(screen.queryByRole("button", { name: "Começar desafio" })).toBeNull();
    advance(5_000);
    expect(screen.getByRole("timer").textContent).toContain("Começa em 2:00");
    expect(onStart).not.toHaveBeenCalled();
    advance(120_000);
    expect(onStart).toHaveBeenCalledTimes(1);
    expect(onStart).toHaveBeenCalledWith(0);
  });

  it("lobby without start time waits for the player and hides the rival score", () => {
    const { onStart } = setup({ ...BASE, rival: { name: "Ana", score: 4321, detail: "17/19" } });
    expect(screen.getByText("Desafiante: Desafiante")).toBeTruthy();
    expect(screen.getByText("O placar de Ana aparece quando você terminar.")).toBeTruthy();
    expect(document.body.textContent).not.toContain("4321");
    expect(document.body.textContent).not.toContain("17/19");
    advance(10_000);
    expect(onStart).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Começar desafio" }));
    expect(onStart).toHaveBeenCalledWith(0);
  });

  it("lobby warns a late player and starts with the delay", () => {
    const { onStart } = setup({ ...BASE, startAt: NOON - 14_000 });
    expect(screen.getByText("Começou há 14s")).toBeTruthy();
    advance(2_000);
    fireEvent.click(screen.getByRole("button", { name: "Começar desafio" }));
    expect(onStart).toHaveBeenCalledWith(16);
  });

  it("lobby says the challenge ended and still lets the player play", () => {
    const { onStart } = setup({ ...BASE, startAt: NOON - 90_000 });
    expect(screen.getByText("Desafio já encerrou")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Começar desafio" }));
    expect(onStart).toHaveBeenCalledWith(90);
  });

  it("lobby warns about a different app version and still lets the player play", () => {
    const { onStart, onCancel } = setup(BASE, false);
    expect(screen.getByRole("alert").textContent).toBe(
      "Versão diferente do app de quem desafiou: recarregue a página para garantir as mesmas questões.",
    );
    fireEvent.click(screen.getByRole("button", { name: "Começar desafio" }));
    expect(onStart).toHaveBeenCalledWith(0);
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });
});
