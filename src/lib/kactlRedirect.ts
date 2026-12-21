import type { LibraryGroup } from "./model";

/** Target in the own library: `<group>/<id>` (T153 AC-1). */
export type LibraryEntryTarget = `${LibraryGroup}/${string}`;

/** Equivalent own-library entry for retired `#kactl/<topic>/<id>` addresses (ADR-T153-1). */
export const KACTL_REDIRECTS: Readonly<Record<string, LibraryEntryTarget>> = {
  "contest/template-cpp": "infra/contest-template",
  "contest/hash-sh": "infra/file-hash",
  "data-structures/unionfind": "structures/dsu",
  "data-structures/fenwicktree": "structures/fenwick-tree",
  "data-structures/segmenttree": "structures/segtree",
  "data-structures/lazysegmenttree": "structures/lazy-segtree",
  "data-structures/rmq": "structures/sparse-table",
  "graph/dinic": "graphs/dinic",
  "graph/scc": "graphs/scc",
  "graph/lca": "graphs/lca",
  "graph/toposort": "graphs/topo-sort",
  "number-theory/crt": "math/crt",
  "number-theory/factor": "math/factorization",
  "number-theory/millerrabin": "math/factorization",
  "number-theory/modulararithmetic": "math/modint",
  "number-theory/modinverse": "math/mod-inverse",
  "number-theory/euclid": "math/mod-inverse",
  "number-theory/modpow": "math/pow-mod",
  "number-theory/eratosthenes": "math/sieve",
  "number-theory/fasteratosthenes": "math/sieve",
  "combinatorial/multinomial": "math/binomials",
  "strings/kmp": "strings/kmp",
  "strings/zfunc": "strings/z-function",
  "strings/hashing": "strings/string-hashing",
  "strings/hashing-codeforces": "strings/string-hashing",
  "geometry/point": "geometry/point",
  "geometry/polygonarea": "geometry/polygon-area",
  "geometry/convexhull": "geometry/convex-hull",
  "various/lis": "techniques/lis",
  "various/fastknapsack": "techniques/knapsack",
};

/**
 * Resolves a `#kactl...` hash (with or without `#`) to `#lib/<group>/<id>` or `#lib`,
 * or returns `null` when `hash` is not a KACTL address.
 */
export function redirectKactlHash(hash: string): string | null {
  const clean = hash.startsWith("#") ? hash.slice(1) : hash;
  if (clean !== "kactl" && !clean.startsWith("kactl/")) return null;
  const rest = clean.slice("kactl/".length);
  const target = Object.hasOwn(KACTL_REDIRECTS, rest) ? KACTL_REDIRECTS[rest] : undefined;
  return target === undefined ? "#lib" : `#lib/${target}`;
}
