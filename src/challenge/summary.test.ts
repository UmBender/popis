import { describe, expect, it } from "vitest";
import {
  challengeTiming,
  displayName,
  formatCountdown,
  lateMessage,
  resultText,
  startAtFor,
} from "./summary";

const MIN = 60_000;
/** 2026-12-08 12:00:00 UTC. */
const NOON = Date.UTC(2026, 11, 8, 12, 0, 0);

describe("challenge summary", () => {
  it("displayName trims, cuts at 24 and falls back to Desafiante", () => {
    expect(displayName("  Ana  ")).toBe("Ana");
    expect(displayName("")).toBe("Desafiante");
    expect(displayName("   ")).toBe("Desafiante");
    expect(displayName("x".repeat(30))).toBe("x".repeat(24));
  });

  it("startAtFor handles now and relative minutes", () => {
    expect(startAtFor({ kind: "now" }, NOON, 0)).toBeUndefined();
    expect(startAtFor({ kind: "in", minutes: 2 }, NOON, 0)).toBe(NOON + 2 * MIN);
    expect(startAtFor({ kind: "in", minutes: 5 }, NOON, 0)).toBe(NOON + 5 * MIN);
  });

  it("startAtFor picks the next HH:MM in the local offset", () => {
    expect(startAtFor({ kind: "at", hhmm: "12:30" }, NOON, 0)).toBe(NOON + 30 * MIN);
    // 11:00 already passed today: tomorrow.
    expect(startAtFor({ kind: "at", hhmm: "11:00" }, NOON, 0)).toBe(NOON + 23 * 60 * MIN);
    // Exactly now is not after now: tomorrow.
    expect(startAtFor({ kind: "at", hhmm: "12:00" }, NOON + 5_000, 0)).toBe(NOON + 24 * 60 * MIN);
    // Brasília (UTC−3): local 09:00 is 12:00 UTC, so 09:10 local is 12:10 UTC.
    expect(startAtFor({ kind: "at", hhmm: "09:10" }, NOON, -180)).toBe(NOON + 10 * MIN);
  });

  it("startAtFor rejects invalid HH:MM", () => {
    for (const hhmm of ["", "9", "24:00", "12:60", "ab:cd", "12:3"]) {
      expect(startAtFor({ kind: "at", hhmm }, NOON, 0), hhmm).toBeUndefined();
    }
  });

  it("challengeTiming tells waiting, ready, late and ended", () => {
    expect(challengeTiming(undefined, NOON, 60_000)).toEqual({ kind: "ready" });
    expect(challengeTiming(NOON + 5_000, NOON, 60_000)).toEqual({
      kind: "waiting",
      remainingMs: 5_000,
    });
    expect(challengeTiming(NOON, NOON, 60_000)).toEqual({ kind: "late", delayS: 0 });
    expect(challengeTiming(NOON - 14_900, NOON, 60_000)).toEqual({ kind: "late", delayS: 14 });
    expect(challengeTiming(NOON - 60_000, NOON, 60_000)).toEqual({ kind: "ended", delayS: 60 });
  });

  it("formatCountdown rounds seconds up", () => {
    expect(formatCountdown(125_000)).toBe("2:05");
    expect(formatCountdown(900)).toBe("0:01");
    expect(formatCountdown(0)).toBe("0:00");
    expect(formatCountdown(600_000)).toBe("10:00");
  });

  it("lateMessage names the delay or the end", () => {
    expect(lateMessage({ kind: "late", delayS: 14 })).toBe("Começou há 14s");
    expect(lateMessage({ kind: "ended", delayS: 200 })).toBe("Desafio já encerrou");
    expect(lateMessage({ kind: "ready" })).toBe("");
    expect(lateMessage({ kind: "waiting", remainingMs: 1 })).toBe("");
  });

  it("resultText writes a compact chat summary with delay and rival", () => {
    expect(
      resultText({
        drillLabel: "Aritmética",
        configLabel: "2 min",
        me: { name: "Bia", score: 20, detail: "20/22" },
        rival: { name: "Ana", score: 18, detail: "18/19" },
        delayS: 14,
      }),
    ).toBe("popis · desafio Aritmética (2 min)\nBia: 20 · 20/22 · +14s\nAna: 18 · 18/19");
    expect(
      resultText({
        drillLabel: "Digitação Texto",
        configLabel: "1 min",
        me: { name: "Desafiante", score: 61, detail: "97%" },
        delayS: 0,
      }),
    ).toBe("popis · desafio Digitação Texto (1 min)\nDesafiante: 61 · 97%");
  });
});
