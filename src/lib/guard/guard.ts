// The copy guard: how much of an entry is in the fingerprint (ADR-T145-1).
import type { AllowedCase } from "./allowed";
import { windowHashes, type Fingerprint } from "./fingerprint";
import { locatedTokens } from "./tokens";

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

const parsed = new WeakMap<Fingerprint, ReadonlySet<string>>();

function hashSet(fingerprint: Fingerprint): ReadonlySet<string> {
  let set = parsed.get(fingerprint);
  if (!set) {
    set = new Set(fingerprint.hashes.match(/.{8}/g));
    parsed.set(fingerprint, set);
  }
  return set;
}

/** The maximal runs of consecutive hits. */
function runs(hits: readonly boolean[]): readonly { first: number; windows: number }[] {
  const found: { first: number; windows: number }[] = [];
  hits.forEach((hit, at) => {
    if (!hit) return;
    const last = found.at(-1);
    if (last && last.first + last.windows === at) last.windows++;
    else found.push({ first: at, windows: 1 });
  });
  return found;
}

export function overlap(code: string, fingerprint: Fingerprint): Overlap {
  const { n } = fingerprint;
  const known = hashSet(fingerprint);
  const { source, tokens } = locatedTokens(code);
  const texts = tokens.map((token) => token.text);
  const hits = windowHashes(texts, n).map((hash) => known.has(hash));

  const passages: Passage[] = [];
  let shared = 0;
  let covered = 0;
  let coveredEnd = 0;
  for (const { first, windows } of runs(hits)) {
    const end = first + windows - 1 + n;
    const length = end - first;
    if (length < MIN_PASSAGE) continue;
    shared += windows;
    // Two runs closer than `n` tokens share some of them.
    covered += end - Math.max(first, coveredEnd);
    coveredEnd = end;
    const text = source.slice(tokens[first]?.start, tokens[end - 1]?.end);
    passages.push({ text, tokens: length });
  }
  return { shared, similarity: tokens.length ? covered / tokens.length : 0, passages };
}

/** The start of the longest passage, on one line. */
function excerpt(passages: readonly Passage[]): string {
  const longest = passages.reduce((a, b) => (b.tokens > a.tokens ? b : a));
  const line = longest.text.replace(/\s+/g, " ");
  return line.length > 80 ? `${line.slice(0, 80)}…` : line;
}

/**
 * One message per copied entry, per exception or pending id with no entry and per
 * id both released and pending. Pending entries are not failed (ADR-T163-1).
 */
export function checkCopies(
  entries: readonly GuardedEntry[],
  fingerprint: Fingerprint,
  allowed: readonly AllowedCase[],
  pending: readonly string[] = [],
): readonly string[] {
  const released = new Set(allowed.map((exception) => exception.id));
  const waiting = new Set(pending);
  const copies = entries.flatMap((entry) => {
    if (released.has(entry.id) || waiting.has(entry.id)) return [];
    const [worst] = [entry.code, entry.example.code]
      .map((code) => overlap(code, fingerprint))
      .sort((a, b) => b.shared - a.shared);
    if (!worst || worst.shared <= MAX_SHARED) return [];
    const percent = Math.round(worst.similarity * 100);
    return [
      `${entry.id}: ${worst.shared} n-gramas em comum (${percent}%): ${excerpt(worst.passages)}`,
    ];
  });
  const ids = new Set(entries.map((entry) => entry.id));
  const orphans = [...released].filter((id) => !ids.has(id));
  return [
    ...copies,
    ...orphans.map((id) => `${id}: exceção sem verbete`),
    ...[...waiting].filter((id) => !ids.has(id)).map((id) => `${id}: pendência sem verbete`),
    ...[...waiting]
      .filter((id) => released.has(id))
      .map((id) => `${id}: liberado e pendente ao mesmo tempo`),
  ];
}
