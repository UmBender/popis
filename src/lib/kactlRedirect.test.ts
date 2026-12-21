import { describe, expect, it } from "vitest";
import { libraryEntries } from "./entries";
import { KACTL_REDIRECTS, redirectKactlHash } from "./kactlRedirect";

describe("T153 AC-1 kactlRedirect", () => {
  it("every redirect target refers to an existing library entry", () => {
    const known = new Set(libraryEntries.map((e) => `${e.group}/${e.id}`));
    expect(Object.keys(KACTL_REDIRECTS).length).toBeGreaterThan(20);
    for (const [kactlPath, libPath] of Object.entries(KACTL_REDIRECTS)) {
      expect(known.has(libPath), `${kactlPath} -> ${libPath}`).toBe(true);
    }
  });

  it.each([
    ["#kactl/contest/template-cpp", "#lib/infra/contest-template"],
    ["#kactl/contest/hash-sh", "#lib/infra/file-hash"],
    ["#kactl/data-structures/unionfind", "#lib/structures/dsu"],
    ["kactl/data-structures/fenwicktree", "#lib/structures/fenwick-tree"],
    ["#kactl/data-structures/segmenttree", "#lib/structures/segtree"],
    ["#kactl/data-structures/lazysegmenttree", "#lib/structures/lazy-segtree"],
    ["#kactl/data-structures/rmq", "#lib/structures/sparse-table"],
    ["#kactl/graph/dinic", "#lib/graphs/dinic"],
    ["#kactl/graph/scc", "#lib/graphs/scc"],
    ["#kactl/graph/lca", "#lib/graphs/lca"],
    ["#kactl/graph/toposort", "#lib/graphs/topo-sort"],
    ["#kactl/number-theory/crt", "#lib/math/crt"],
    ["#kactl/number-theory/factor", "#lib/math/factorization"],
    ["#kactl/strings/kmp", "#lib/strings/kmp"],
    ["#kactl/strings/zfunc", "#lib/strings/z-function"],
    ["#kactl/geometry/convexhull", "#lib/geometry/convex-hull"],
    ["#kactl/various/lis", "#lib/techniques/lis"],
  ])("redirectKactlHash maps %j to %j", (hash, expected) => {
    expect(redirectKactlHash(hash)).toBe(expected);
  });

  it.each([
    "#kactl",
    "kactl",
    "#kactl/",
    "#kactl/graph",
    "#kactl/graph/mincut",
    "#kactl/numerical/simplex",
    "#kactl/unknown/entry",
    "#kactl/graph/dinic/extra",
  ])("redirectKactlHash falls back to #lib for unmapped %j", (hash) => {
    expect(redirectKactlHash(hash)).toBe("#lib");
  });

  it.each(["", "#", "#cpp", "#cpp/sort", "#lib", "#lib/structures/dsu", "#kactl2", "#kactl-other"])(
    "redirectKactlHash returns null for non-KACTL hash %j",
    (hash) => {
      expect(redirectKactlHash(hash)).toBeNull();
    },
  );
});
