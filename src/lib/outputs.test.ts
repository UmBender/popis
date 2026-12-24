import { describe, expect, it } from "vitest";
import { libraryEntries, type GroupOutputs } from "./entries";

const modules = import.meta.glob<GroupOutputs>("./entries/*/outputs.ts", { eager: true });
const stress = import.meta.glob<string>("./stress/**/*.{cpp,h}", {
  query: "?raw",
  import: "default",
  eager: true,
});

const checks = new Map(Object.values(modules).flatMap((m) => Object.entries(m.checks ?? {})));
const outputIds = Object.values(modules).flatMap((m) => Object.keys(m.outputs));

const group = (name: string) => libraryEntries.filter((e) => e.group === name);

async function digest(parts: readonly string[]): Promise<string> {
  const bytes = new TextEncoder().encode(parts.join("\0"));
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, "0")).join("");
}

describe("library oracle results", () => {
  it("every library entry has a stress test recorded as passed", () => {
    const failing = libraryEntries.filter(
      (e) =>
        e.stress !== `${e.group}/${e.id}.cpp` ||
        stress[`./stress/${e.stress}`] === undefined ||
        checks.get(e.id)?.stress !== "passed",
    );

    expect(libraryEntries.length).toBeGreaterThanOrEqual(7);
    expect(failing.map((e) => e.id)).toEqual([]);
  });

  it("every recorded check matches the current sources", async () => {
    const stale: string[] = [];
    for (const e of libraryEntries) {
      const source = await digest([
        e.code,
        e.example.code,
        e.example.input ?? "",
        stress[`./stress/${e.stress}`] ?? "",
        stress["./stress/test.h"] ?? "",
      ]);
      if (checks.get(e.id)?.source !== source) stale.push(e.id);
    }

    expect(libraryEntries.length).toBeGreaterThanOrEqual(7);
    expect(stale).toEqual([]);
  });

  it("library outputs keep no result without an entry", () => {
    const ids = libraryEntries.map((e) => e.id).sort();

    expect(ids.length).toBeGreaterThanOrEqual(7);
    expect([...checks.keys()].sort()).toEqual(ids);
    expect([...outputIds].sort()).toEqual(ids);
  });
});

describe("library infra and structures", () => {
  it("infra holds the contest template and the file hash", () => {
    const infra = group("infra");

    expect(infra.map((e) => [e.id, e.archetype, e.origin])).toEqual([
      ["contest-template", "infra", "templates/cp.cpp"],
      ["file-hash", "infra", "popis"],
    ]);
    expect(infra[0]!.code).toContain("void solve()");
    expect(infra[0]!.code).toContain("#define dbg(");
    expect(infra[1]!.code).toContain("string fileHash(const string &");
  });

  it("file hash example prints eight hex digits", () => {
    const entry = libraryEntries.find((e) => e.id === "file-hash");

    expect(entry?.example.input).toBeTruthy();
    expect(entry?.output).toMatch(/^[0-9a-f]{8}\n$/);
  });

  it("structures hold the imported entries, the merge sort tree and Li Chao", () => {
    const ids = ["dsu", "fenwick-tree", "segtree", "lazy-segtree", "sparse-table"];

    expect(group("structures").map((e) => [e.id, e.archetype, e.origin])).toEqual([
      ...ids.map((id) => [id, "structure", `dsa/${id}.cpp`]),
      ["merge-sort-tree", "structure", "popis"],
      ["li-chao", "structure", "dsa/li-chao.cpp"],
    ]);
    expect(group("structures").filter((e) => e.output.trim() === "")).toEqual([]);
  });

  it("structure templates take their operations as template parameters", () => {
    const code = (id: string) => libraryEntries.find((e) => e.id === id)?.code ?? "";

    expect(code("segtree")).toContain("template <class T, T (*op)(T, T), T (*e)()> struct Segtree");
    expect(code("lazy-segtree")).toContain(
      "template <class T, T (*op)(T, T), T (*e)(), class U, T (*mapping)(U, T), U (*compose)(U, U), U (*id)()>",
    );
    expect(code("sparse-table")).toContain("template <class T, T (*op)(T, T)> struct SparseTable");
  });

  it("merge sort tree template counts by value in a range", () => {
    const entry = libraryEntries.find((e) => e.id === "merge-sort-tree");

    expect(entry?.code).toContain("template <class T> struct MergeSortTree");
    expect(entry?.code).toContain("int countLess(int l, int r, const T &x) const");
    expect(entry?.code).toContain("int countRange(int l, int r, const T &lo, const T &hi) const");
    expect(entry?.output).toBe("2\n3\n3\n2 9\n");
  });

  it("merge sort tree template finds the kth smallest and largest of a range", () => {
    const entry = libraryEntries.find((e) => e.id === "merge-sort-tree");

    expect(entry?.code).toContain("T kthSmallest(int l, int r, int k) const");
    expect(entry?.code).toContain("T kthLargest(int l, int r, int k) const");
    expect(entry?.example.code).toContain("mst.kthSmallest(2, 8, 1)");
    expect(entry?.example.code).toContain("mst.kthLargest(2, 8, 0)");
  });

  it("li chao template adds lines and segments", () => {
    const entry = libraryEntries.find((e) => e.id === "li-chao");

    expect(entry?.code).toContain("template <class T = long long, bool MAX = false> struct LiChao");
    expect(entry?.code).toContain("void addLine(T a, T b)");
    expect(entry?.code).toContain("void addSegment(T a, T b, long long l, long long r)");
    expect(entry?.code).toContain("T query(long long x) const");
    expect(entry?.example.code).toContain(".addLine(");
    expect(entry?.example.code).toContain(".query(");
    expect(entry?.output).toBe("20\n");
  });
});
