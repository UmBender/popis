import type { JsonValue } from "../core/problem";

/** The 19 drills a challenge can use, in menu order (T93). */
export const CHALLENGE_DRILLS = [
  "arithmetic",
  "factoring",
  "division",
  "algebra",
  "estimation",
  "sums",
  "primes",
  "vim-motion",
  "vim-edit",
  "gdb-commands",
  "gdb-output",
  "shell-commands",
  "regex-practice",
  "compile-read",
  "wa-hunt",
  "stl",
  "icpc",
  "typing",
  "text",
] as const;

export type ChallengeDrillId = (typeof CHALLENGE_DRILLS)[number];

/**
 * A player's summarized round: `score` is the number of correct answers in
 * timed drills and the rounded net WPM in typing drills (ADR-T93-1).
 */
export type Score = {
  readonly name: string;
  readonly score: number;
  /** Short text, e.g. "17/19" or "97%". */
  readonly detail: string;
};

/** Everything a `#challenge=` link carries (ADR-T93-1, `v: 1`). */
export type Challenge = {
  readonly v: 1;
  readonly drill: ChallengeDrillId;
  /** The drill's settings in its stored format; auto level never applies. */
  readonly config: JsonValue;
  readonly seed: number;
  /** FNV-1a of the first 5 prompts (`challengeChecksum`). */
  readonly checksum: number;
  /** Scheduled start, epoch ms; absent means "start when ready". */
  readonly startAt?: number;
  /** Nickname of who challenged, at most 24 characters. */
  readonly author?: string;
  /** Score of who challenged, hidden until the player finishes. */
  readonly rival?: Score;
};

export type DecodeError = "malformed" | "version" | "drill";

export type DecodeResult =
  | { readonly ok: true; readonly challenge: Challenge }
  | { readonly ok: false; readonly error: DecodeError };

/** Start options of the challenge panel. */
export type StartChoice =
  | { readonly kind: "now" }
  | { readonly kind: "in"; readonly minutes: number }
  | { readonly kind: "at"; readonly hhmm: string };

/** Where the clock stands relative to a challenge's start. */
export type Timing =
  | { readonly kind: "ready" }
  | { readonly kind: "waiting"; readonly remainingMs: number }
  | { readonly kind: "late"; readonly delayS: number }
  | { readonly kind: "ended"; readonly delayS: number };
