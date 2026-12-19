// The committed fingerprint of the sources the library must not copy (ADR-T145-1).
import { normalizedTokens } from "./tokens";

/** Tokens in one n-gram. */
export const NGRAM = 8;

export type Fingerprint = {
  readonly n: number;
  /** The distinct n-gram hashes, sorted, 8 hexadecimal digits each. */
  readonly hashes: string;
};

/** 32-bit FNV-1a of `text`, as 8 hexadecimal digits. */
function hash(text: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  return (h >>> 0).toString(16).padStart(8, "0");
}

/** The hash of each window of `n` normalized tokens, identifiers numbered within it. */
export function windowHashes(tokens: readonly string[], n: number): readonly string[] {
  return Array.from({ length: Math.max(0, tokens.length - n + 1) }, (_, at) => {
    const names = new Map<string, string>();
    const window = tokens.slice(at, at + n).map((token) => {
      // A lone "$" is not an identifier alias.
      if (token.length < 2 || !token.startsWith("$")) return token;
      const name = names.get(token) ?? `$${names.size}`;
      names.set(token, name);
      return name;
    });
    return hash(window.join(" "));
  });
}

/** One hash per window of `n` tokens, identifiers numbered within the window. */
export function gramHashes(code: string, n: number): readonly string[] {
  return windowHashes(normalizedTokens(code), n);
}

/** Every string under a `code` key of the source data, at any depth. */
export function sourceCodes(data: unknown): readonly string[] {
  if (typeof data !== "object" || data === null) return [];
  return Object.entries(data).flatMap(([key, value]) =>
    key === "code" && typeof value === "string" ? [value] : sourceCodes(value),
  );
}

export function buildFingerprint(codes: readonly string[], n: number = NGRAM): Fingerprint {
  const hashes = new Set(codes.flatMap((code) => gramHashes(code, n)));
  return { n, hashes: [...hashes].sort().join("") };
}
