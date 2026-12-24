// The report the owner reads at integration (ADR-T163-1).
import type { Fingerprint } from "./fingerprint";
import type { GuardedEntry, Passage } from "./guard";

export type Measure = {
  readonly shared: number;
  /** Whole percentage of the tokens covered by the passages. */
  readonly percent: number;
  readonly passages: readonly Passage[];
};

export type Similarity = {
  readonly id: string;
  readonly limit: number;
  /** The code or the example shares more n-grams than the limit. */
  readonly over: boolean;
  readonly code: Measure;
  readonly example: Measure;
};

/** One line per pending entry, from the most to the least similar. */
export function similarityReport(
  entries: readonly GuardedEntry[],
  fingerprint: Fingerprint,
  pending: readonly string[],
): readonly Similarity[] {
  throw new Error(`todo: ${entries.length} ${fingerprint.n} ${pending.length}`);
}
