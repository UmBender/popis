// Borderline cases released by the owner, one by one (ADR-T145-1). Only the
// owner adds one.

export type AllowedCase = {
  /** The entry id. */
  readonly id: string;
  readonly reason: string;
};

export const ALLOWED: readonly AllowedCase[] = [
  {
    id: "lazy-segtree",
    reason:
      "the owner's own code (~/.config/nvim/lib/dsa/lazy-segtree.cpp); the shared n-grams are the standard lazy segment tree template, released by the owner in T146",
  },
];
