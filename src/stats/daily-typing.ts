import { createRng, deriveSeed } from "../core/rng";
import { generateBurst, generateCodeSnippet } from "../typing/codegen";
import type { Language } from "../typing/corpus";
import { generateWeakLines } from "../typing/weak-text";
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
  if (!Number.isFinite(value)) return DAILY_TYPING_DEFAULT_MINUTES;
  return Math.min(DAILY_TYPING_MAX_MINUTES, Math.max(DAILY_TYPING_MIN_MINUTES, Math.round(value)));
}

/**
 * The block's fixed list of items, more than fit in its time. The kinds
 * rotate from a seeded offset, so none comes twice in a row.
 */
export function buildDailyTypingBlock(input: DailyTypingInput): DailyTypingPlan {
  const { languages, weakTargets } = input;
  if (languages.length === 0) throw new RangeError("a typing block needs a language");
  const minutes = clampDailyTypingMinutes(input.minutes);
  const kinds = DAILY_TYPING_KINDS.filter((kind) => kind !== "weak" || weakTargets.length > 0);
  const offset = createRng(input.seed).int(0, kinds.length - 1);
  let weakCount = 0;
  const items = Array.from(
    { length: minutes * DAILY_TYPING_ITEMS_PER_MINUTE },
    (_, index): DailyTypingItem => {
      const kind = kinds[(offset + index) % kinds.length]!;
      const seed = deriveSeed(input.seed, index);
      if (kind === "weak") {
        const { ngram } = weakTargets[weakCount++ % weakTargets.length]!;
        const text = generateWeakLines(ngram, seed, DAILY_TYPING_WEAK_LINES).join("\n");
        return { index, kind, seed, id: `weak:${ngram}:${String(seed)}`, text, ngram };
      }
      const generate = kind === "burst" ? generateBurst : generateCodeSnippet;
      const { id, text } = generate(seed, languages);
      return { index, kind, seed, id, text, ngram: null };
    },
  );
  return { minutes, durationMs: minutes * 60_000, items };
}

/** One row per kind that has a finished item, in `DAILY_TYPING_KINDS` order. */
export function summarizeDailyTyping(
  results: readonly DailyTypingItemResult[],
): DailyTypingKindSummary[] {
  return DAILY_TYPING_KINDS.flatMap((kind) => {
    const ofKind = results.filter((r) => r.kind === kind);
    if (ofKind.length === 0) return [];
    const total = (pick: (r: DailyTypingItemResult) => number) =>
      ofKind.reduce((sum, r) => sum + pick(r), 0);
    const timeMs = total((r) => r.timeMs);
    const keystrokes = total((r) => r.keystrokes);
    return [
      {
        kind,
        items: ofKind.length,
        wpm: timeMs > 0 ? total((r) => r.typeableChars) / 5 / (timeMs / 60_000) : 0,
        accuracy: keystrokes > 0 ? total((r) => r.correct) / keystrokes : 0,
      },
    ];
  });
}

export function formatDailyTypingRow(summary: DailyTypingKindSummary): string {
  const { kind, items, wpm, accuracy } = summary;
  const count = `${String(items)} ${items === 1 ? "item" : "itens"}`;
  return `${DAILY_TYPING_KIND_LABELS[kind]}: ${count} · ${String(Math.round(wpm))} WPM · ${String(Math.round(accuracy * 100))}% de acerto`;
}

/** The time left as `m:ss`, rounded up to the second. */
export function formatDailyTypingClock(remainingMs: number): string {
  const seconds = Math.ceil(Math.max(0, remainingMs) / 1000);
  return `${String(Math.floor(seconds / 60))}:${String(seconds % 60).padStart(2, "0")}`;
}
