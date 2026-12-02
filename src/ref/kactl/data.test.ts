import { describe, expect, it } from "vitest";
import { LINK_ONLY_BLURBS } from "./blurbs";
import { entryId, entryName } from "./import";
import { KACTL_DATA } from "./index";
import { classifyLicense, MAINTAINER_PERMITTED } from "./license";
import type { KactlEntry, KactlFull, KactlTopic } from "./model";
import { allRows, countOf } from "./query";
import { fileUrl, KACTL_COMMIT, KACTL_REPO, treeUrl } from "./source";

// T63 AC-3/AC-6: the data generated from the pinned commit publishes code only under a
// redistributable licence (ADR-T63-1) or, for the 23 listed files, with the maintainer's
// permission (T71 AC-4, ADR-T71-1).

const ROWS = allRows(KACTL_DATA);
const ENTRIES: readonly KactlEntry[] = ROWS.map((r) => r.entry);
const byPath = (path: string): KactlEntry => {
  const entry = ENTRIES.find((e) => e.path === path);
  if (entry === undefined) throw new Error(`no entry ${path}`);
  return entry;
};
const fullAt = (path: string): KactlFull => {
  const entry = byPath(path);
  if (entry.kind !== "full") throw new Error(`${path} is link-only`);
  return entry;
};
const topic = (id: string): KactlTopic => {
  const t = KACTL_DATA.topics.find((x) => x.id === id);
  if (t === undefined) throw new Error(`no topic ${id}`);
  return t;
};
const layout = (id: string) =>
  topic(id).sections.map((s) => [s.title, s.entries.map((e) => e.name)]);

/**
 * The 23 files that were link-only under ADR-T63-1, now published with the maintainer's
 * permission (ADR-T71-1), with their License field as written ("" when the file has none).
 */
const PERMITTED: Readonly<Record<string, string>> = {
  "combinatorial/multinomial.h": "",
  "contest/hash.sh": "",
  "contest/template.cpp": "",
  "data-structures/Treap.h": "",
  "geometry/3dHull.h": "",
  "geometry/DelaunayTriangulation.h": "",
  "geometry/PolyhedronVolume.h": "",
  "geometry/kdTree.h": "",
  "graph/LinkCutTree.h": "",
  "graph/MaximumIndependentSet.h": "",
  "graph/MinCostMaxFlow.h": "",
  "graph/MinCut.h": "",
  "graph/TopoSort.h": "",
  "number-theory/euclid.h": "",
  "numerical/IntDeterminant.h": "",
  "numerical/MatrixInverse-mod.h": "",
  "numerical/MatrixInverse.h": "",
  "numerical/Polynomial.h": "",
  "strings/Manacher.h": "",
  "strings/SuffixTree.h": "",
  "geometry/PolygonUnion.h": "Unknown",
  "strings/SuffixArray.h": "Unknown",
  "numerical/Simplex.h": "MIT",
};

/** Published files whose source is only the header comment. */
const NO_CODE: readonly string[] = [
  "graph/MaximumIndependentSet.h",
  "graph/MinCut.h",
  "various/KnuthDP.h",
];

/** Published files without an Author field. */
const NO_AUTHOR: readonly string[] = ["contest/hash.sh", "contest/template.cpp"];

/** Includes marked `/** keep-include *\/` in the source stay in the code, without the marker. */
const KEPT_INCLUDES: Readonly<Record<string, readonly string[]>> = {
  "data-structures/HashMap.h": ["#include <bits/extc++.h>"],
  "data-structures/OrderStatisticTree.h": ["#include <bits/extc++.h>"],
  "graph/MinCostMaxFlow.h": ["#include <bits/extc++.h>"],
  "various/SIMD.h": ['#include "immintrin.h"'],
};

const count = <T extends string>(values: readonly T[]) =>
  values.reduce<Record<string, number>>((acc, v) => ({ ...acc, [v]: (acc[v] ?? 0) + 1 }), {});

describe("kactl source", () => {
  it("kactl data comes from the pinned commit", () => {
    expect(KACTL_COMMIT).toBe("a699a7a26a2e61d0fdac07fc3f062c7661420009");
    expect(KACTL_DATA.commit).toBe(KACTL_COMMIT);
    expect(KACTL_REPO).toBe("https://github.com/kth-competitive-programming/kactl");
    expect(fileUrl("abc", "graph/Dinic.h")).toBe(
      "https://github.com/kth-competitive-programming/kactl/blob/abc/content/graph/Dinic.h",
    );
    expect(treeUrl("abc")).toBe("https://github.com/kth-competitive-programming/kactl/tree/abc");
  });
});

describe("kactl data", () => {
  it("kactl data keeps the topic order of kactl.tex", () => {
    expect(KACTL_DATA.topics.map((t) => [t.id, t.title, countOf(t)])).toEqual([
      ["contest", "Prova", 2],
      ["data-structures", "Estruturas de dados", 14],
      ["numerical", "Numérico", 22],
      ["number-theory", "Teoria dos números", 17],
      ["combinatorial", "Combinatória", 2],
      ["graph", "Grafos", 29],
      ["geometry", "Geometria", 34],
      ["strings", "Strings", 9],
      ["various", "Diversos", 15],
      ["tex", "Ferramentas", 1],
    ]);
  });

  it("kactl data holds each of the 145 code files once with consistent fields", () => {
    expect(ENTRIES).toHaveLength(145);
    expect(new Set(ENTRIES.map((e) => e.path)).size).toBe(145);
    for (const t of KACTL_DATA.topics) {
      const ids = t.sections.flatMap((s) => s.entries.map((e) => e.id));
      expect(new Set(ids).size, t.id).toBe(ids.length);
    }
    for (const e of ENTRIES) {
      const [folder, fileName] = e.path.split("/");
      expect(e.topic, e.path).toBe(folder);
      expect(e.name, e.path).toBe(entryName(fileName ?? ""));
      expect(e.id, e.path).toBe(entryId(e.name));
      expect(e.url, e.path).toBe(fileUrl(KACTL_COMMIT, e.path));
    }
    for (const t of KACTL_DATA.topics) {
      for (const s of t.sections) for (const e of s.entries) expect(e.topic).toBe(t.id);
    }
  });

  it("kactl data places sections in chapter order with Outros last", () => {
    expect(layout("contest")).toEqual([["", ["template.cpp", "hash.sh"]]]);
    expect(layout("graph").map(([title]) => title)).toEqual([
      "Fundamentals",
      "Network flow",
      "Matching",
      "DFS algorithms",
      "Coloring",
      "Heuristics",
      "Trees",
      "Outros",
    ]);
    expect(layout("graph")[0]).toEqual([
      "Fundamentals",
      ["BellmanFord", "FloydWarshall", "TopoSort"],
    ]);
    expect(layout("graph").at(-1)).toEqual(["Outros", ["Dinic"]]);
    expect(layout("data-structures")).toEqual([
      [
        "",
        [
          "OrderStatisticTree",
          "HashMap",
          "SegmentTree",
          "LazySegmentTree",
          "UnionFindRollback",
          "SubMatrix",
          "Matrix",
          "LineContainer",
          "Treap",
          "FenwickTree",
          "FenwickTree2d",
          "RMQ",
          "MoQueries",
        ],
      ],
      ["Outros", ["UnionFind"]],
    ]);
    expect(layout("strings")).toEqual([
      [
        "",
        [
          "KMP",
          "Zfunc",
          "Manacher",
          "MinRotation",
          "SuffixArray",
          "SuffixTree",
          "Hashing",
          "AhoCorasick",
        ],
      ],
      ["Outros", ["Hashing-codeforces"]],
    ]);
    expect(layout("geometry").at(-1)).toEqual([
      "Outros",
      [
        "CircleLine",
        "DelaunayTriangulation",
        "LineProjectionReflection",
        "ManhattanMST",
        "PolygonUnion",
      ],
    ]);
    expect(layout("number-theory").at(-1)).toEqual(["Outros", ["Eratosthenes", "Euclid.java"]]);
    expect(layout("numerical").at(-1)).toEqual(["Outros", ["MatrixInverse-mod"]]);
    expect(layout("various").at(-1)).toEqual(["Outros", ["Unrolling"]]);
    expect(layout("combinatorial")).toEqual([
      ["Permutations", ["IntPerm"]],
      ["Partitions and subsets", ["multinomial"]],
    ]);
    expect(layout("tex")).toEqual([["Outros", ["preprocessor.py"]]]);
  });

  it("kactl data publishes code only under a redistributable licence or the maintainer permission", () => {
    for (const e of ENTRIES) {
      if (e.kind === "full") {
        const field = e.licenseField === "" ? undefined : e.licenseField;
        expect(classifyLicense(field, e.path, MAINTAINER_PERMITTED), e.path).toEqual({
          kind: "full",
          license: e.license,
          notice: e.notice,
        });
        expect(e.code === "", e.path).toBe(NO_CODE.includes(e.path));
      } else {
        expect(e.kind, e.path).toBe("link");
        expect(Object.keys(e).sort(), e.path).toEqual(
          ["blurb", "id", "kind", "name", "path", "reason", "topic", "url"].sort(),
        );
      }
    }
  });

  it("kactl data lists no link-only file and the 23 permitted files with their licence field", () => {
    const links = Object.fromEntries(
      ENTRIES.flatMap((e) => (e.kind === "link" ? [[e.path, e.reason] as const] : [])),
    );
    expect(links).toEqual({});
    const permitted = Object.fromEntries(
      ENTRIES.flatMap((e) =>
        e.kind === "full" && e.license === "maintainer-permission"
          ? [[e.path, e.licenseField] as const]
          : [],
      ),
    );
    expect(permitted).toEqual(PERMITTED);
    expect([...MAINTAINER_PERMITTED].sort()).toEqual(Object.keys(PERMITTED).sort());
  });

  it("kactl data counts licences as in ADR-T71-1", () => {
    const full = ENTRIES.flatMap((e) => (e.kind === "full" ? [e.license] : []));
    const links = ENTRIES.flatMap((e) => (e.kind === "link" ? [e.reason] : []));
    expect(count(full)).toEqual({
      CC0: 116,
      Unlicense: 2,
      MIT: 1,
      "BSL-1.0": 2,
      "GFDL-1.2": 1,
      "maintainer-permission": 23,
    });
    expect(count(links)).toEqual({});
  });

  it("link-only entries carry the blurbs of blurbs.ts", () => {
    for (const e of ENTRIES) {
      if (e.kind === "link") expect(e.blurb, e.path).toBe(LINK_ONLY_BLURBS[e.path]);
    }
  });

  it("published code keeps no KACTL header, pragma or include", () => {
    for (const e of ENTRIES) {
      if (e.kind !== "full" || e.path.endsWith(".py")) continue;
      expect(e.code.startsWith("/**"), e.path).toBe(false);
      expect(e.code.includes("License:"), e.path).toBe(false);
      const lines = e.code.split("\n");
      expect(lines.includes("#pragma once"), e.path).toBe(false);
      expect(
        lines.filter((l) => l.trim().startsWith("#include")),
        e.path,
      ).toEqual(KEPT_INCLUDES[e.path] ?? []);
      if (NO_AUTHOR.includes(e.path)) expect(e.author, e.path).toBeUndefined();
      else expect(e.author?.length ?? 0, e.path).toBeGreaterThan(0);
    }
  });
});

describe("kactl data spot checks", () => {
  it("FastSubsetTransform carries the GFDL notice and its converted header", () => {
    const fst = fullAt("numerical/FastSubsetTransform.h");
    expect(fst).toMatchObject({
      id: "fastsubsettransform",
      license: "GFDL-1.2",
      licenseField: "GNU Free Documentation License 1.2",
      notice: "GFDL-1.2",
      author: "Lucian Bicsi",
      date: "2015-06-25",
      source: "csacademy",
      time: "O(N log N)",
      description:
        "Transform to a basis with fast convolutions of the form c[z] = Σ_(z = x ⊕ y) a[x] · b[y], where ⊕ is one of AND, OR, XOR. The size of a must be a power of two.",
      includes: [],
    });
    expect(fst.code.startsWith("void FST(vi& a, bool inv) {")).toBe(true);
    expect(fst.code).toContain("\t\t\t\tinv ? pii(v, u - v) : pii(u + v, u); // OR\n");
    expect(fst.code).not.toContain("include-line");
  });

  it("FastDelaunay carries the verified MIT notice", () => {
    expect(fullAt("geometry/FastDelaunay.h")).toMatchObject({
      license: "MIT",
      notice: "MIT-delaunay-triangulation",
      author: "Philippe Legault",
      source: "https://github.com/Bathlamos/delaunay-triangulation/",
      time: "O(n log n)",
      includes: ["Point.h"],
    });
  });

  it("HullDiameter and LineHullIntersection carry the Boost licence", () => {
    expect(fullAt("geometry/HullDiameter.h")).toMatchObject({
      license: "BSL-1.0",
      notice: "BSL-1.0",
      time: "O(n)",
      includes: ["Point.h"],
      description:
        "Returns the two points with max distance on a convex hull (ccw, no duplicate/collinear points).",
    });
    expect(fullAt("geometry/LineHullIntersection.h")).toMatchObject({
      license: "BSL-1.0",
      notice: "BSL-1.0",
    });
  });

  it("ConvexHull and MinRotation are Unlicense without a notice", () => {
    expect(fullAt("geometry/ConvexHull.h")).toMatchObject({
      license: "Unlicense",
      notice: null,
      time: "O(n log n)",
      description:
        "Returns a vector of the points of the convex hull in counter-clockwise order. Points on the edge of the hull between two other points are not considered part of the hull.",
    });
    expect(fullAt("strings/MinRotation.h")).toMatchObject({ license: "Unlicense", notice: null });
  });

  it("FloydWarshall and UnionFind convert descriptions and complexities", () => {
    expect(fullAt("graph/FloydWarshall.h")).toMatchObject({
      id: "floydwarshall",
      license: "CC0",
      notice: null,
      author: "Simon Lindholm",
      source: "http://en.wikipedia.org/wiki/Floyd–Warshall_algorithm",
      time: "O(N^3)",
      status: "slightly tested",
      description:
        "Calculates all-pairs shortest path in a directed graph that might have negative edge weights. Input is an distance matrix m, where m[i][j] = inf if i and j are not adjacent. As output, m[i][j] is set to the shortest distance between i and j, inf if no path, or -inf if the path goes through a negative-weight cycle.",
    });
    expect(fullAt("data-structures/UnionFind.h")).toMatchObject({
      id: "unionfind",
      time: "O(α(N))",
      description: "Disjoint-set data structure.",
    });
  });

  it("Euclid.java and preprocessor.py are published under CC0", () => {
    expect(fullAt("number-theory/Euclid.java")).toMatchObject({
      id: "euclid-java",
      name: "Euclid.java",
      license: "CC0",
    });
    expect(fullAt("tex/preprocessor.py")).toMatchObject({
      id: "preprocessor-py",
      name: "preprocessor.py",
      license: "CC0",
      includes: [],
    });
  });

  it("Simplex, MinCut, SuffixArray and the contest files are published with the maintainer permission", () => {
    const simplex = fullAt("numerical/Simplex.h");
    expect(simplex).toMatchObject({
      kind: "full",
      license: "maintainer-permission",
      licenseField: "MIT",
      notice: null,
      author: "Stanford",
      source: "Stanford Notebook",
      status: "seems to work?",
      includes: [],
    });
    expect(simplex.code.startsWith("typedef double T;")).toBe(true);
    expect(simplex.code).toContain("struct LPSolver {");

    expect(byPath("graph/MinCut.h")).toMatchObject({
      kind: "full",
      license: "maintainer-permission",
      licenseField: "",
      notice: null,
      author: "Simon Lindholm",
      date: "2015-05-13",
      source: "Wikipedia",
      status: "works",
      includes: [],
      code: "",
    });

    const suffixArray = fullAt("strings/SuffixArray.h");
    expect(suffixArray).toMatchObject({
      license: "maintainer-permission",
      licenseField: "Unknown",
      notice: null,
      author: "罗穗骞, chilli",
      date: "2019-04-11",
      source:
        "Suffix array - a powerful tool for dealing with strings\n(Chinese IOI National team training paper, 2009)",
      status: "stress-tested",
    });
    expect(suffixArray.code.startsWith("struct SuffixArray {")).toBe(true);

    const template = fullAt("contest/template.cpp");
    expect(template).toMatchObject({
      license: "maintainer-permission",
      licenseField: "",
      includes: ["bits/stdc++.h"],
    });
    expect(template.author).toBeUndefined();
    expect(template.code.startsWith("using namespace std;")).toBe(true);

    expect(fullAt("contest/hash.sh")).toMatchObject({
      license: "maintainer-permission",
      licenseField: "",
      includes: [],
      code: [
        "# Hashes a file, ignoring all whitespace and comments. Use for",
        "# verifying that code was correctly typed.",
        "cpp -dD -P -fpreprocessed | tr -d '[:space:]'| md5sum |cut -c-6",
      ].join("\n"),
    });
  });
});
