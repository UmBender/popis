import { describe, expect, it } from "vitest";
import { libraryEntries } from "../../entries";

const group = libraryEntries.filter((e) => e.group === "techniques");
const entry = (id: string) => group.find((e) => e.id === id);
const code = (id: string) => entry(id)?.code ?? "";
const example = (id: string) => entry(id)?.example.code ?? "";

describe("library techniques", () => {
  it("techniques hold binary search, LIS and knapsack in order", () => {
    expect(group.map((e) => [e.id, e.archetype, e.origin])).toEqual([
      ["binary-search", "algorithm", "dsa/binary-search.cpp"],
      ["lis", "algorithm", "dsa/lis.cpp"],
      ["knapsack", "algorithm", "popis"],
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
});
