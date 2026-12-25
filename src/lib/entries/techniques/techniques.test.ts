import { describe, expect, it } from "vitest";
import { layoutDiagram } from "../../../ref/visualLayout";
import { libraryEntries } from "../../entries";

const group = libraryEntries.filter((e) => e.group === "techniques");
const entry = (id: string) => group.find((e) => e.id === id);
const code = (id: string) => entry(id)?.code ?? "";
const example = (id: string) => entry(id)?.example.code ?? "";
const textOf = (id: string) => {
  const e = entry(id);
  return [e?.when, e?.whenNot, e?.io, ...(e?.pitfalls ?? [])].join("\n");
};

const T199 = [
  ["ternary-search", "T ternarySearch(T lo, T hi, F f)", "ternarySearch("],
  ["knuth-dp", "long long knuthDp(int n, F cost)", "knuthDp("],
  [
    "offline-deletions",
    "void offlineDeletions(const vector<pair<char, K>> &events, Add add, Undo undo, Query query)",
    "offlineDeletions(",
  ],
  [
    "lis-3d",
    "vector<int> lis3d(const vector<array<long long, 3>> &ps, const vector<long long> &w)",
    "lis3d(",
  ],
] as const;

const T199_IDS = T199.map(([id]) => id);

const T199_TEXT = [
  ["ternary-search", /platô/i],
  ["ternary-search", /f\(m \+ 1\)/],
  ["ternary-search", /golden-section-search/],
  ["knuth-dp", /quadrangular/i],
  ["knuth-dp", /monot[oô]n/i],
  ["knuth-dp", /silêncio/i],
  ["knuth-dp", /dnc-dp/],
  ["offline-deletions", /divisão e conquista/i],
  ["offline-deletions", /conectividade/i],
  ["offline-deletions", /repetid/i],
  ["offline-deletions", /dsu-rollback/],
  ["lis-3d", /CDQ/],
  ["lis-3d", /ordem/i],
  ["lis-3d", /iguais/i],
  ["lis-3d", /negativ/i],
  ["lis-3d", /`lis`/],
] as const;

const T200 = [
  [
    "subset-sum-bitset",
    [
      "struct SubsetSum",
      "SubsetSum subsetSum(const vector<int> &w)",
      "vector<int> subsetFor(int s) const",
    ],
    ["subsetSum(", "subsetFor("],
  ],
  [
    "bounded-subset-sum",
    ["int boundedSubsetSum(const vector<int> &w, int t)"],
    ["boundedSubsetSum("],
  ],
  [
    "bounded-knapsack",
    [
      "struct Item",
      "constexpr long long UNREACHABLE = LLONG_MIN",
      "vector<long long> boundedKnapsack(const vector<Item> &items, int cap)",
    ],
    ["boundedKnapsack("],
  ],
] as const;

const T200_IDS = T200.map(([id]) => id);

const T200_TEXT = [
  ["subset-sum-bitset", /último item/i],
  ["subset-sum-bitset", /recuper/i],
  ["subset-sum-bitset", /soma 0/i],
  ["subset-sum-bitset", /S √S/],
  ["bounded-subset-sum", /pesos pequenos/i],
  ["bounded-subset-sum", /`t` grande/i],
  ["bounded-subset-sum", /negativ/i],
  ["bounded-subset-sum", /subset-sum-bitset/],
  ["bounded-knapsack", /fila monótona/i],
  ["bounded-knapsack", /resto/i],
  ["bounded-knapsack", /peso exato/i],
  ["bounded-knapsack", /peso até/i],
  ["bounded-knapsack", /UNREACHABLE/],
  ["bounded-knapsack", /`knapsack`/],
] as const;

const T201 = [
  [
    "interval-cover",
    ["optional<vector<int>> intervalCover(pair<T, T> target, const vector<pair<T, T>> &iv)"],
    ["intervalCover("],
  ],
  [
    "constant-intervals",
    ["void constantIntervals(long long lo, long long hi, F f, G g)"],
    ["constantIntervals("],
  ],
  [
    "distinct-intervals",
    ["optional<vector<long long>> distinctIntegers(const vector<pair<long long, long long>> &iv)"],
    ["distinctIntegers("],
  ],
  [
    "largest-rectangle",
    [
      "struct HistRect",
      "struct GridRect",
      "HistRect largestRectangle(const vector<long long> &h)",
      "GridRect largestRectangle(const vector<string> &grid, char freeCell = '.')",
    ],
    ["largestRectangle("],
  ],
] as const;

const T201_IDS = T201.map(([id]) => id);

const T201_TEXT = [
  ["interval-cover", /mais distante/i],
  ["interval-cover", /buraco/i],
  ["interval-cover", /alvo vazio/i],
  ["constant-intervals", /poucos valores/i],
  ["constant-intervals", /não monótona/i],
  ["constant-intervals", /pul/i],
  ["constant-intervals", /n \/ i/],
  ["distinct-intervals", /acaba antes/i],
  ["distinct-intervals", /Hall/],
  ["distinct-intervals", /1e18/],
  ["distinct-intervals", /percorr/i],
  ["largest-rectangle", /pilha monótona/i],
  ["largest-rectangle", /sentinela/i],
  ["largest-rectangle", /alturas iguais/i],
  ["largest-rectangle", /matriz vazia/i],
  ["largest-rectangle", /célula livre/i],
] as const;

describe("library techniques", () => {
  it("techniques hold the thirteen earlier entries and then interval cover, constant intervals, distinct integers and largest rectangle in order", () => {
    expect(group.map((e) => [e.id, e.archetype, e.origin])).toEqual([
      ["binary-search", "algorithm", "dsa/binary-search.cpp"],
      ["lis", "algorithm", "dsa/lis.cpp"],
      ["knapsack", "algorithm", "popis"],
      ["count-inversions", "algorithm", "popis"],
      ["mo", "algorithm", "dsa/mo-queries.cpp"],
      ["dnc-dp", "algorithm", "popis"],
      ["ternary-search", "algorithm", "popis"],
      ["knuth-dp", "algorithm", "popis"],
      ["offline-deletions", "algorithm", "popis"],
      ["lis-3d", "algorithm", "popis"],
      ["subset-sum-bitset", "algorithm", "popis"],
      ["bounded-subset-sum", "algorithm", "popis"],
      ["bounded-knapsack", "algorithm", "popis"],
      ["interval-cover", "algorithm", "popis"],
      ["constant-intervals", "algorithm", "popis"],
      ["distinct-intervals", "algorithm", "popis"],
      ["largest-rectangle", "algorithm", "popis"],
    ]);
    expect(group.filter((e) => e.output.trim() === "")).toEqual([]);
  });

  it("binary search template offers the integer and real searches", () => {
    expect(code("binary-search")).toContain("T firstTrue(T lo, T hi, F pred)");
    expect(code("binary-search")).toContain("T lastTrue(T lo, T hi, F pred)");
    expect(code("binary-search")).toContain("T firstTrueReal(T lo, T hi, F pred, int iters = 100)");
    expect(example("binary-search")).toContain("firstTrue(");
  });

  it("LIS template returns the indices and the lengths", () => {
    expect(code("lis")).toContain("vector<int> lis(const vector<T> &a, bool strict = true");
    expect(code("lis")).toContain("vector<int> lisEnding(const vector<T> &a, bool strict = true");
    expect(example("lis")).toContain("lis(");
  });

  it("knapsack template takes weights, values and capacity and returns the table", () => {
    expect(code("knapsack")).toContain(
      "vector<long long> knapsack(const vector<int> &w, const vector<long long> &v, int cap)",
    );
    expect(example("knapsack")).toContain("knapsack(");
  });

  it("inversion template counts with a merge sort in 64 bits", () => {
    expect(code("count-inversions")).toContain("long long countInversions(vector<T> a)");
    expect(code("count-inversions")).toContain("long long sortCounting(vector<T> &a");
    expect(entry("count-inversions")?.output).toBe("3\n2\n10\n");
  });

  it("mo template offers the one-sided and two-sided callbacks", () => {
    expect(code("mo")).toContain("vector<int> moOrder(const vector<pair<int, int>> &q, int n)");
    expect(code("mo")).toContain(
      "void mo(const vector<pair<int, int>> &q, int n, Add add, Rem remove, Ans answer)",
    );
    expect(code("mo")).toContain(
      "void mo(const vector<pair<int, int>> &q, int n, AL addLeft, AR addRight, RL removeLeft, RR removeRight, Ans answer)",
    );
    expect(example("mo")).toContain("mo(");
  });

  it("Mo example prints the distinct values of each range", () => {
    expect(entry("mo")?.output).toBe("2\n3\n4\n1\n");
  });

  it.each(["dnc-dp"])("T169 AC-1 entry %s defines its template", (id) => {
    expect(entry(id)).toMatchObject({ stress: `techniques/${id}.cpp` });
    expect(code(id)).toContain("long long dncDp(int n, int k, F cost)");
    expect(code(id).match(/SPDX-License-Identifier/g)).toHaveLength(1);
    expect(example(id)).toContain("dncDp(");
  });

  it.each(["dnc-dp"])("T169 AC-2 entry %s has a visual that fits 390 px", (id) => {
    const visuals = entry(id)?.visuals ?? [];

    expect(visuals.length).toBeGreaterThan(0);
    for (const block of visuals) {
      if (block.kind === "diagram") {
        expect(layoutDiagram(block.diagram).width).toBeLessThanOrEqual(390);
      }
    }
  });

  it.each(T199)("T199 AC-1 entry %s defines its template", (id, signature, call) => {
    expect(entry(id)).toMatchObject({ stress: `techniques/${id}.cpp` });
    expect(code(id)).toContain(signature);
    expect(code(id).match(/SPDX-License-Identifier/g)).toHaveLength(1);
    expect(example(id)).toContain(call);
  });

  it("T199 AC-1 offline-deletions example carries dsu-rollback and its template does not", () => {
    expect(example("offline-deletions")).toMatch(/\bstruct DsuRollback\b/);
    expect(code("offline-deletions")).not.toMatch(/\bstruct DsuRollback\b/);
  });

  it.each(T199_IDS)("T199 AC-2 entry %s has a visual that fits 390 px", (id) => {
    const visuals = entry(id)?.visuals ?? [];

    expect(visuals.length).toBeGreaterThan(0);
    for (const block of visuals) {
      if (block.kind === "diagram") {
        expect(layoutDiagram(block.diagram).width).toBeLessThanOrEqual(390);
      }
    }
  });

  it.each(T199_TEXT)("T199 AC-2 entry %s text covers %s", (id, topic) => {
    expect(textOf(id)).toMatch(topic);
  });

  it.each(T200)("T200 AC-1 entry %s defines its template", (id, signatures, calls) => {
    expect(entry(id)).toMatchObject({ stress: `techniques/${id}.cpp` });
    for (const signature of signatures) expect(code(id)).toContain(signature);
    expect(code(id).match(/SPDX-License-Identifier/g)).toHaveLength(1);
    for (const call of calls) expect(example(id)).toContain(call);
  });

  it.each(T200_IDS)("T200 AC-2 entry %s has a visual that fits 390 px", (id) => {
    const visuals = entry(id)?.visuals ?? [];

    expect(visuals.length).toBeGreaterThan(0);
    for (const block of visuals) {
      if (block.kind === "diagram") {
        expect(layoutDiagram(block.diagram).width).toBeLessThanOrEqual(390);
      }
    }
  });

  it.each(T200_TEXT)("T200 AC-2 entry %s text covers %s", (id, topic) => {
    expect(textOf(id)).toMatch(topic);
  });

  it.each(T201)("T201 AC-1 entry %s defines its template", (id, signatures, calls) => {
    expect(entry(id)).toMatchObject({ stress: `techniques/${id}.cpp` });
    for (const signature of signatures) expect(code(id)).toContain(signature);
    expect(code(id).match(/SPDX-License-Identifier/g)).toHaveLength(1);
    for (const call of calls) expect(example(id)).toContain(call);
  });

  it.each(T201_IDS)("T201 AC-2 entry %s has a visual that fits 390 px", (id) => {
    const visuals = entry(id)?.visuals ?? [];

    expect(visuals.length).toBeGreaterThan(0);
    for (const block of visuals) {
      if (block.kind === "diagram") {
        expect(layoutDiagram(block.diagram).width).toBeLessThanOrEqual(390);
      }
    }
  });

  it.each(T201_TEXT)("T201 AC-2 entry %s text covers %s", (id, topic) => {
    expect(textOf(id)).toMatch(topic);
  });
});
