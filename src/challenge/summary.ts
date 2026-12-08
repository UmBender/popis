import type { Score, StartChoice, Timing } from "./types";

const MAX_NAME = 24;
const MINUTE_MS = 60_000;
const DAY_MS = 24 * 60 * MINUTE_MS;

/** Trimmed nickname cut at 24 characters; empty becomes "Desafiante". */
export function displayName(nick: string): string {
  const name = nick.trim().slice(0, MAX_NAME);
  return name === "" ? "Desafiante" : name;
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
  if (choice.kind === "now") return undefined;
  if (choice.kind === "in") return nowMs + choice.minutes * MINUTE_MS;
  const match = /^(\d{2}):(\d{2})$/.exec(choice.hhmm);
  if (match === null) return undefined;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return undefined;
  const offsetMs = utcOffsetMin * MINUTE_MS;
  // Work in local wall-clock time, then shift back to UTC.
  const localNow = nowMs + offsetMs;
  const localMidnight = Math.floor(localNow / DAY_MS) * DAY_MS;
  let target = localMidnight + (hours * 60 + minutes) * MINUTE_MS;
  if (target <= localNow) target += DAY_MS;
  return target - offsetMs;
}

export function challengeTiming(
  startAt: number | undefined,
  nowMs: number,
  durationMs: number,
): Timing {
  if (startAt === undefined) return { kind: "ready" };
  if (nowMs < startAt) return { kind: "waiting", remainingMs: startAt - nowMs };
  const delay = nowMs - startAt;
  const delayS = Math.floor(delay / 1000);
  return delay < durationMs ? { kind: "late", delayS } : { kind: "ended", delayS };
}

/** `m:ss`, seconds rounded up. */
export function formatCountdown(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const seconds = total % 60;
  return `${String(Math.floor(total / 60))}:${String(seconds).padStart(2, "0")}`;
}

/** "Começou há Xs", "Desafio já encerrou" or "". */
export function lateMessage(timing: Timing): string {
  if (timing.kind === "late") return `Começou há ${String(timing.delayS)}s`;
  if (timing.kind === "ended") return "Desafio já encerrou";
  return "";
}

export type ResultTextInput = {
  readonly drillLabel: string;
  readonly configLabel: string;
  readonly me: Score;
  readonly rival?: Score;
  readonly delayS: number;
};

function line(score: Score, delayS = 0): string {
  const base = `${score.name}: ${String(score.score)} · ${score.detail}`;
  return delayS > 0 ? `${base} · +${String(delayS)}s` : base;
}

/** Compact chat text of a challenge result. */
export function resultText({
  drillLabel,
  configLabel,
  me,
  rival,
  delayS,
}: ResultTextInput): string {
  const lines = [`popis · desafio ${drillLabel} (${configLabel})`, line(me, delayS)];
  if (rival !== undefined) lines.push(line(rival));
  return lines.join("\n");
}
