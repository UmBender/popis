import type { Language } from "../typing/corpus";
import type { WeakTarget } from "./weak";

export const DAILY_TYPING_MIN_MINUTES = 3;
export const DAILY_TYPING_MAX_MINUTES = 15;
export const DAILY_TYPING_DEFAULT_MINUTES = 5;
export const DAILY_TYPING_ITEMS_PER_MINUTE = 4;
export const DAILY_TYPING_WEAK_LINES = 2;

export type DailyTypingKind = "weak" | "burst" | "code";

export const DAILY_TYPING_KINDS: readonly DailyTypingKind[] = ["weak", "burst", "code"];

export const DAILY_TYPING_KIND_LABELS: Readonly<Record<DailyTypingKind, string>> = {
  weak: "Pontos fracos",
  burst: "Rajada",
  code: "Código gerado",
};

/** Why the block is short, without numbers or promises (AC-3). */
export const DAILY_TYPING_NOTE =
  "Sessões curtas e espaçadas parecem render menos na hora, mas fixam mais com o tempo.";

export type DailyTypingInput = {
  readonly seed: number;
  readonly minutes: number;
  readonly languages: readonly Language[];
  readonly weakTargets: readonly WeakTarget[];
};

export type DailyTypingItem = {
  readonly index: number;
  readonly kind: DailyTypingKind;
  readonly seed: number;
  readonly id: string;
  readonly text: string;
  /** The practised target, only on `weak` items. */
  readonly ngram: string | null;
};

export type DailyTypingPlan = {
  /** Already clamped. */
  readonly minutes: number;
  readonly durationMs: number;
  readonly items: readonly DailyTypingItem[];
};

export type DailyTypingItemResult = {
  readonly kind: DailyTypingKind;
  readonly typeableChars: number;
  readonly keystrokes: number;
  readonly correct: number;
  readonly timeMs: number;
};

export type DailyTypingKindSummary = {
  readonly kind: DailyTypingKind;
  readonly items: number;
  readonly wpm: number;
  readonly accuracy: number;
};

export function clampDailyTypingMinutes(value: number): number {
  throw new Error(`todo ${String(value)}`);
}

export function buildDailyTypingBlock(input: DailyTypingInput): DailyTypingPlan {
  throw new Error(`todo ${String(input.seed)}`);
}

export function summarizeDailyTyping(
  results: readonly DailyTypingItemResult[],
): DailyTypingKindSummary[] {
  throw new Error(`todo ${String(results.length)}`);
}

export function formatDailyTypingRow(summary: DailyTypingKindSummary): string {
  throw new Error(`todo ${summary.kind}`);
}

export function formatDailyTypingClock(remainingMs: number): string {
  throw new Error(`todo ${String(remainingMs)}`);
}
