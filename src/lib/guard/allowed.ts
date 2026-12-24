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
  {
    id: "z-function",
    reason:
      "the owner's own code (~/.config/nvim/lib/strings/z-function.cpp); the shared n-grams are the ubiquitous standard form of the Z-function loop, released by the owner in T149",
  },
  {
    id: "point",
    reason:
      "the owner's own code (~/.config/nvim/lib/geometry/point.cpp); the shared n-grams are the ubiquitous standard form of the Point struct, released by the owner in T150",
  },
  {
    id: "convex-hull",
    reason:
      "the owner's own code (~/.config/nvim/lib/geometry/); it fails only because its code embeds the Point struct, the ubiquitous standard form released with point by the owner in T150",
  },
  {
    id: "polygon-area",
    reason:
      "the owner's own code (~/.config/nvim/lib/geometry/); it fails only because its code embeds the Point struct, the ubiquitous standard form released with point by the owner in T150",
  },
  {
    id: "suffix-array",
    reason:
      "the owner's own code (~/.config/nvim/lib/strings/suffix-array.cpp and lcp.cpp); the shared n-grams are the common form of prefix doubling and of Kasai's loop, released by the owner in T162",
  },
  {
    id: "segment-intersection",
    reason:
      "written from scratch; it passes the limit only because its code embeds the Point struct, released with point in T150; the rest is a sort/unique/erase idiom and plain calls, released by the owner at the integration of T168",
  },
  {
    id: "point-in-polygon",
    reason:
      "written from scratch; every shared n-gram is in the embedded Point struct, released with point in T150; released by the owner at the integration of T168",
  },
  {
    id: "closest-pair",
    reason:
      "written from scratch; it passes the limit only because its code embeds the Point struct, released with point in T150; the rest is the iota and index sort idiom, released by the owner at the integration of T168",
  },
];
