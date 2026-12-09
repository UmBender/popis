// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { challengeChecksum } from "../../challenge/checksum";
import { decodeChallenge } from "../../challenge/codec";
import { defaultChallengeConfig } from "../../challenge/drills";
import type { Challenge } from "../../challenge/types";
import { manualClock } from "../../core/clock";
import { ChallengePanel } from "./ChallengePanel";

const NOON = Date.UTC(2026, 11, 8, 12, 0, 0);
const CONFIG = defaultChallengeConfig("arithmetic");

function setup() {
  const onCopy = vi.fn<(hash: string) => void>();
  const onEnter = vi.fn<(challenge: Challenge) => void>();
  const newSeed = vi.fn(() => 77);
  render(
    <ChallengePanel
      drill="arithmetic"
      config={CONFIG}
      clock={manualClock(NOON)}
      newSeed={newSeed}
      utcOffsetMin={0}
      onCopy={onCopy}
      onEnter={onEnter}
    />,
  );
  return { onCopy, onEnter, newSeed };
}

function copied(onCopy: ReturnType<typeof vi.fn>): Challenge {
  const hash = onCopy.mock.calls.at(-1)?.[0] as string;
  const decoded = decodeChallenge(hash);
  if (decoded === null || !decoded.ok) throw new Error(`bad hash ${hash}`);
  return decoded.challenge;
}

describe("ChallengePanel", () => {
  it("challenge panel offers start choices, nickname and actions", () => {
    setup();
    const panel = screen.getByRole("region", { name: "Desafio" });
    expect(panel).toBeTruthy();
    for (const name of ["Agora", "+2 min", "+5 min", "Horário"]) {
      expect(screen.getByRole("radio", { name })).toBeTruthy();
    }
    expect(screen.getByRole<HTMLInputElement>("radio", { name: "Agora" }).checked).toBe(true);
    expect(screen.queryByRole("textbox", { name: "Horário (HH:MM)" })).toBeNull();
    expect(
      screen.getByRole<HTMLInputElement>("textbox", { name: "Apelido (opcional)" }).maxLength,
    ).toBe(24);
    expect(screen.getByRole("button", { name: "Copiar link" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Entrar no desafio" })).toBeTruthy();
  });

  it("challenge panel copies a link with seed, config and checksum and no start", () => {
    const { onCopy, newSeed } = setup();
    fireEvent.click(screen.getByRole("button", { name: "Copiar link" }));
    fireEvent.click(screen.getByRole("button", { name: "Copiar link" }));
    expect(newSeed).toHaveBeenCalledTimes(1);
    expect(copied(onCopy)).toEqual({
      v: 1,
      drill: "arithmetic",
      config: CONFIG,
      seed: 77,
      checksum: challengeChecksum("arithmetic", CONFIG, 77),
    });
  });

  it("challenge panel schedules +2 min and keeps the trimmed nickname", () => {
    const { onEnter } = setup();
    fireEvent.click(screen.getByRole("radio", { name: "+2 min" }));
    fireEvent.change(screen.getByRole("textbox", { name: "Apelido (opcional)" }), {
      target: { value: "  Bia " },
    });
    fireEvent.click(screen.getByRole("button", { name: "Entrar no desafio" }));
    expect(onEnter).toHaveBeenCalledTimes(1);
    expect(onEnter.mock.calls[0]?.[0]).toMatchObject({
      startAt: NOON + 120_000,
      author: "Bia",
      seed: 77,
    });
  });

  it("challenge panel schedules an HH:MM start", () => {
    const { onCopy } = setup();
    fireEvent.click(screen.getByRole("radio", { name: "Horário" }));
    fireEvent.change(screen.getByRole("textbox", { name: "Horário (HH:MM)" }), {
      target: { value: "12:30" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Copiar link" }));
    const challenge = copied(onCopy);
    expect(challenge.startAt).toBe(NOON + 30 * 60_000);
    expect(challenge.author).toBeUndefined();
  });
});
