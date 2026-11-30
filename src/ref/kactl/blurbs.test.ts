import { describe, expect, it } from "vitest";
import { LINK_ONLY_BLURBS } from "./blurbs";

// T63 AC-3: every link-only file gets one sentence written by us, in Portuguese.

const LINK_ONLY_PATHS = [
  "combinatorial/multinomial.h",
  "contest/hash.sh",
  "contest/template.cpp",
  "data-structures/Treap.h",
  "geometry/3dHull.h",
  "geometry/DelaunayTriangulation.h",
  "geometry/PolygonUnion.h",
  "geometry/PolyhedronVolume.h",
  "geometry/kdTree.h",
  "graph/LinkCutTree.h",
  "graph/MaximumIndependentSet.h",
  "graph/MinCostMaxFlow.h",
  "graph/MinCut.h",
  "graph/TopoSort.h",
  "number-theory/euclid.h",
  "numerical/IntDeterminant.h",
  "numerical/MatrixInverse-mod.h",
  "numerical/MatrixInverse.h",
  "numerical/Polynomial.h",
  "numerical/Simplex.h",
  "strings/Manacher.h",
  "strings/SuffixArray.h",
  "strings/SuffixTree.h",
];

describe("link-only blurbs", () => {
  it("blurbs cover exactly the 23 link-only files", () => {
    expect(Object.keys(LINK_ONLY_BLURBS).sort()).toEqual([...LINK_ONLY_PATHS].sort());
  });

  it("each blurb is one short sentence ending with a period", () => {
    for (const [path, blurb] of Object.entries(LINK_ONLY_BLURBS)) {
      expect(blurb.length, path).toBeGreaterThanOrEqual(10);
      expect(blurb.length, path).toBeLessThanOrEqual(160);
      expect(blurb.endsWith("."), path).toBe(true);
      expect(blurb, path).toBe(blurb.trim());
      expect(blurb.includes("\n"), path).toBe(false);
    }
  });

  it("blurbs are all different", () => {
    const values = Object.values(LINK_ONLY_BLURBS);
    expect(new Set(values).size).toBe(values.length);
  });
});
