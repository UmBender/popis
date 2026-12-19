// The committed fingerprint of the sources the library must not copy (ADR-T145-1).

/** Tokens in one n-gram. */
export const NGRAM = 8;

export type Fingerprint = {
  readonly n: number;
  /** The distinct n-gram hashes, sorted, 8 hexadecimal digits each. */
  readonly hashes: string;
};

/** One hash per window of `n` tokens, identifiers numbered within the window. */
export function gramHashes(_code: string, _n: number): readonly string[] {
  throw new Error("todo");
}

/** Every string under a `code` key of the source data, at any depth. */
export function sourceCodes(_data: unknown): readonly string[] {
  throw new Error("todo");
}

export function buildFingerprint(_codes: readonly string[], _n: number = NGRAM): Fingerprint {
  throw new Error("todo");
}
