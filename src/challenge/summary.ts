import type { Score, StartChoice, Timing } from "./types";

/** Trimmed nickname cut at 24 characters; empty becomes "Desafiante". */
export function displayName(nick: string): string {
  void nick;
  throw new Error("todo");
}

/**
 * Epoch ms of the chosen start, or undefined to start now (or on a bad
 * HH:MM). `utcOffsetMin` is added to UTC to get local time (−180 in Brasília).
 */
export function startAtFor(
  choice: StartChoice,
  nowMs: number,
  utcOffsetMin: number,
): number | undefined {
  void choice;
  void nowMs;
  void utcOffsetMin;
  throw new Error("todo");
}

export function challengeTiming(
  startAt: number | undefined,
  nowMs: number,
  durationMs: number,
): Timing {
  void startAt;
  void nowMs;
  void durationMs;
  throw new Error("todo");
}

/** `m:ss`, seconds rounded up. */
export function formatCountdown(ms: number): string {
  void ms;
  throw new Error("todo");
}

/** "Começou há Xs", "Desafio já encerrou" or "". */
export function lateMessage(timing: Timing): string {
  void timing;
  throw new Error("todo");
}

export type ResultTextInput = {
  readonly drillLabel: string;
  readonly configLabel: string;
  readonly me: Score;
  readonly rival?: Score;
  readonly delayS: number;
};

/** Compact chat text of a challenge result. */
export function resultText(input: ResultTextInput): string {
  void input;
  throw new Error("todo");
}
