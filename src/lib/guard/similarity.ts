// The report the owner reads at integration (ADR-T163-1).
import type { Fingerprint } from "./fingerprint";
import { MAX_SHARED, overlap, type GuardedEntry, type Passage } from "./guard";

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

function measure(code: string, fingerprint: Fingerprint): Measure {
  const { shared, similarity, passages } = overlap(code, fingerprint);
  return { shared, percent: Math.round(similarity * 100), passages };
}

const worst = ({ code, example }: Similarity): number => Math.max(code.shared, example.shared);

/** One line per pending entry, from the most to the least similar. */
export function similarityReport(
  entries: readonly GuardedEntry[],
  fingerprint: Fingerprint,
  pending: readonly string[],
): readonly Similarity[] {
  const waiting = new Set(pending);
  return entries
    .filter((entry) => waiting.has(entry.id))
    .map((entry) => {
      const code = measure(entry.code, fingerprint);
      const example = measure(entry.example.code, fingerprint);
      const over = Math.max(code.shared, example.shared) > MAX_SHARED;
      return { id: entry.id, limit: MAX_SHARED, over, code, example };
    })
    .sort((a, b) => worst(b) - worst(a));
}
