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
  {
    id: "min-mean-cycle",
    reason:
      "the shared n-grams are the usual loops of Karp's recurrence; released by the owner at the integration of T177",
  },
  {
    id: "gomory-hu",
    reason:
      "the shared n-grams are the common form of the embedded Dinic and the loop that adds the edges; released by the owner at the integration of T178",
  },
  {
    id: "power-series",
    reason:
      "the shared n-grams are the NTT bit reversal and the usual Newton iteration loops; released by the owner at the integration of T187",
  },
  {
    id: "string-runs",
    reason:
      "it shares the suffix array it builds on, released in T162, and the usual sparse table loop; released by the owner at the integration of T191",
  },
  {
    id: "suffix-tree",
    reason:
      "it shares the suffix array it builds on, released in T162, and one short loop over the nodes; released by the owner at the integration of T191",
  },
  {
    id: "circle-polygon-area",
    reason:
      "every shared n-gram is in the embedded Point struct, released with point in T150; released by the owner at the integration of T192",
  },
  {
    id: "hull-diameter",
    reason:
      "every shared n-gram is in the embedded Point struct, released with point in T150; released by the owner at the integration of T192",
  },
  {
    id: "point-in-convex",
    reason:
      "every shared n-gram is in the embedded Point struct, released with point in T150; released by the owner at the integration of T192",
  },
  {
    id: "polygon-center",
    reason:
      "every shared n-gram is in the embedded Point struct, released with point in T150; released by the owner at the integration of T192",
  },
  {
    id: "polygon-cut",
    reason:
      "every shared n-gram is in the embedded Point struct, released with point in T150; released by the owner at the integration of T192",
  },
  {
    id: "angle-sort",
    reason:
      "every shared n-gram is in the embedded Point struct, released with point in T150; released by the owner at the integration of T193",
  },
  {
    id: "line-distance",
    reason:
      "it shares the embedded Point struct, released with point in T150, and the sort/unique/erase idiom; released by the owner at the integration of T193",
  },
  {
    id: "line-intersection",
    reason:
      "every shared n-gram is in the embedded Point struct, released with point in T150; released by the owner at the integration of T193",
  },
  {
    id: "line-projection",
    reason:
      "every shared n-gram is in the embedded Point struct, released with point in T150; released by the owner at the integration of T193",
  },
  {
    id: "linear-transformation",
    reason:
      "every shared n-gram is in the embedded Point struct, released with point in T150; released by the owner at the integration of T193",
  },
  {
    id: "circle-circle",
    reason:
      "every shared n-gram is in the embedded Point struct, released with point in T150; released by the owner at the integration of T194",
  },
  {
    id: "circle-line",
    reason:
      "every shared n-gram is in the embedded Point struct, released with point in T150; released by the owner at the integration of T194",
  },
  {
    id: "circle-tangents",
    reason:
      "every shared n-gram is in the embedded Point struct, released with point in T150; released by the owner at the integration of T194",
  },
  {
    id: "circumcircle",
    reason:
      "every shared n-gram is in the embedded Point struct, released with point in T150; released by the owner at the integration of T194",
  },
  {
    id: "enclosing-circle",
    reason:
      "it shares the embedded Point struct, released with point in T150, and one short passage of the nested loops; released by the owner at the integration of T194",
  },
  {
    id: "halfplane-intersection",
    reason:
      "every shared n-gram is in the embedded Point struct, released with point in T150; released by the owner at the integration of T195",
  },
  {
    id: "line-hull-intersection",
    reason:
      "every shared n-gram is in the embedded Point struct, released with point in T150; released by the owner at the integration of T195",
  },
  {
    id: "minkowski-sum",
    reason:
      "every shared n-gram is in the embedded Point struct, released with point in T150; released by the owner at the integration of T195",
  },
  {
    id: "polygon-union",
    reason:
      "every shared n-gram is in the embedded Point struct, released with point in T150; released by the owner at the integration of T195",
  },
  {
    id: "kd-tree",
    reason:
      "every shared n-gram is in the embedded Point struct, released with point in T150; released by the owner at the integration of T196",
  },
  {
    id: "manhattan-mst",
    reason:
      "it shares the embedded Point struct, released with point in T150, and the iota and index sort idiom; released by the owner at the integration of T196",
  },
  {
    id: "planar-faces",
    reason:
      "every shared n-gram is in the embedded Point struct, released with point in T150; released by the owner at the integration of T196",
  },
  {
    id: "rectangle-union",
    reason:
      "it shares the embedded Point struct, released with point in T150, and the usual cover-count segment tree of the sweep with the sort/unique idiom; released by the owner at the integration of T196",
  },
  {
    id: "delaunay",
    reason:
      "it shares the embedded Point struct, released with point in T150, and the well-known divide and conquer merge over quad-edges (connect, splice, inCircle); released by the owner at the integration of T197",
  },
  {
    id: "hull-3d",
    reason:
      "every shared n-gram is in the embedded Point3 struct, the 3D form of Point with formulas that have hardly another shape; released by the owner at the integration of T198",
  },
  {
    id: "point-3d",
    reason:
      "every shared n-gram is in the embedded Point3 struct, the 3D form of Point with formulas that have hardly another shape; released by the owner at the integration of T198",
  },
  {
    id: "polyhedron-volume",
    reason:
      "every shared n-gram is in the embedded Point3 struct, the 3D form of Point with formulas that have hardly another shape; released by the owner at the integration of T198",
  },
  {
    id: "spherical-distance",
    reason:
      "every shared n-gram is in the embedded Point3 struct, the 3D form of Point with formulas that have hardly another shape; released by the owner at the integration of T198",
  },
  {
    id: "lis-3d",
    reason:
      "the shared n-grams are the iota and index sort idiom and plain sort calls; released by the owner at the integration of T199",
  },
  {
    id: "offline-deletions",
    reason:
      "the shared n-grams are the usual segment tree over time and the rollback DSU; released by the owner at the integration of T199",
  },
  {
    id: "fenwick-2d-offline",
    reason:
      "the shared n-grams are the sort and unique idiom of coordinate compression, once for xs and once for each ys; released by the owner at the integration of T174",
  },
];
