// The copy guard: how much of an entry is in the fingerprint (ADR-T145-1).
import type { AllowedCase } from "./allowed";
import type { Fingerprint } from "./fingerprint";

/** A shared passage with fewer tokens than this does not count. */
export const MIN_PASSAGE = 40;

/** An entry fails with more shared n-grams than this. */
export const MAX_SHARED = 100;

export type Passage = {
  readonly text: string;
  readonly tokens: number;
};

export type Overlap = {
  /** n-grams in the passages that count. */
  readonly shared: number;
  /** Fraction of the tokens covered by those passages. */
  readonly similarity: number;
  readonly passages: readonly Passage[];
};

/** What the guard reads of a library entry. */
export type GuardedEntry = {
  readonly id: string;
  readonly code: string;
  readonly example: { readonly code: string };
};

export function overlap(_code: string, _fingerprint: Fingerprint): Overlap {
  throw new Error("todo");
}

/** One message per copied entry and per exception with no entry. */
export function checkCopies(
  _entries: readonly GuardedEntry[],
  _fingerprint: Fingerprint,
  _allowed: readonly AllowedCase[],
): readonly string[] {
  throw new Error("todo");
}
