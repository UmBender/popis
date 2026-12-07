import { describe, expect, it } from "vitest";
import type { KactlData, KactlFull, KactlLink } from "./model";
import {
  allRows,
  availableKactlLicenses,
  countOf,
  filterKactlRows,
  findEntry,
  resolveView,
  searchKactl,
  summary,
} from "./query";

// T63 AC-7: rows, summaries, views and search over a small hand-made data set.

const base = (topic: string, id: string, name: string) => ({
  id,
  name,
  path: `${topic}/${name}.h`,
  topic,
  url: `https://example.org/${topic}/${name}.h`,
});

const full = (
  topic: string,
  id: string,
  name: string,
  description: string | undefined,
  time?: string,
): KactlFull => ({
  kind: "full",
  ...base(topic, id, name),
  license: "CC0",
  licenseField: "CC0",
  notice: null,
  author: "A",
  ...(description !== undefined ? { description } : {}),
  ...(time !== undefined ? { time } : {}),
  includes: [],
  code: "int x;",
});

const link = (topic: string, id: string, name: string, blurb: string): KactlLink => ({
  kind: "link",
  ...base(topic, id, name),
  reason: "missing",
  blurb,
});

const FLOYD = full(
  "graph",
  "floydwarshall",
  "FloydWarshall",
  "Calculates all-pairs shortest path. Input is a matrix.",
  "O(N^3)",
);
const MINCUT = link("graph", "mincut", "MinCut", "Corte mínimo global de um grafo.");
const DINIC = full("graph", "dinic", "Dinic", "Flow algorithm.");
const KMP = full("strings", "kmp", "KMP", "Finds all occurrences of a pattern in a text. Linear.");
const SA = link("strings", "suffixarray", "SuffixArray", "Vetor de sufixos ordenados.");

const DATA: KactlData = {
  commit: "abc",
  topics: [
    {
      id: "graph",
      title: "Grafos",
      sections: [
        { title: "Fundamentals", entries: [FLOYD] },
        { title: "Network flow", entries: [MINCUT] },
        { title: "Outros", entries: [DINIC] },
      ],
    },
    { id: "strings", title: "Strings", sections: [{ title: "", entries: [KMP, SA] }] },
  ],
};

const ROWS = allRows(DATA);
const names = (query: string) => searchKactl(ROWS, query).map((r) => r.entry.name);

describe("rows and counts", () => {
  it("allRows lists entries in topic and section order with their titles", () => {
    expect(ROWS.map((r) => [r.entry.name, r.topicTitle, r.sectionTitle])).toEqual([
      ["FloydWarshall", "Grafos", "Fundamentals"],
      ["MinCut", "Grafos", "Network flow"],
      ["Dinic", "Grafos", "Outros"],
      ["KMP", "Strings", ""],
      ["SuffixArray", "Strings", ""],
    ]);
  });

  it("countOf counts the entries of every section of a topic", () => {
    expect(DATA.topics.map(countOf)).toEqual([3, 2]);
  });
});

describe("summary", () => {
  it("summary keeps the first sentence of a description", () => {
    expect(summary(FLOYD)).toBe("Calculates all-pairs shortest path.");
    expect(summary(DINIC)).toBe("Flow algorithm.");
  });

  it("summary of a link-only entry is its blurb", () => {
    expect(summary(MINCUT)).toBe("Corte mínimo global de um grafo.");
  });

  it("summary is empty without a description", () => {
    expect(summary(full("graph", "x", "X", undefined))).toBe("");
  });

  it("summary keeps a sentence without a following space whole", () => {
    expect(summary(full("graph", "x", "X", "Ends here.Next"))).toBe("Ends here.Next");
  });

  it("summary cuts a long sentence at 119 characters and an ellipsis", () => {
    const long = "a".repeat(130);
    const result = summary(full("graph", "x", "X", long));
    expect(result).toBe(`${"a".repeat(119)}…`);
    expect(result).toHaveLength(120);
    const exact = "b".repeat(120);
    expect(summary(full("graph", "x", "X", exact))).toBe(exact);
  });
});

describe("views", () => {
  it("findEntry finds an entry by topic and id", () => {
    expect(findEntry(DATA, "graph", "dinic")).toBe(DINIC);
    expect(findEntry(DATA, "strings", "suffixarray")).toBe(SA);
    expect(findEntry(DATA, "graph", "kmp")).toBeNull();
    expect(findEntry(DATA, "nope", "dinic")).toBeNull();
  });

  it("resolveView keeps known views and falls back for unknown ones", () => {
    expect(resolveView(DATA, null)).toEqual({ kind: "home" });
    expect(resolveView(DATA, { kind: "home" })).toEqual({ kind: "home" });
    expect(resolveView(DATA, { kind: "topic", topic: "graph" })).toEqual({
      kind: "topic",
      topic: "graph",
    });
    expect(resolveView(DATA, { kind: "topic", topic: "nope" })).toEqual({ kind: "home" });
    expect(resolveView(DATA, { kind: "entry", topic: "graph", id: "dinic" })).toEqual({
      kind: "entry",
      topic: "graph",
      id: "dinic",
    });
    expect(resolveView(DATA, { kind: "entry", topic: "graph", id: "nope" })).toEqual({
      kind: "topic",
      topic: "graph",
    });
    expect(resolveView(DATA, { kind: "entry", topic: "nope", id: "dinic" })).toEqual({
      kind: "home",
    });
  });
});

describe("searchKactl", () => {
  it("searchKactl returns every row for an empty query", () => {
    expect(searchKactl(ROWS, "")).toEqual(ROWS);
    expect(searchKactl(ROWS, "   ")).toEqual(ROWS);
  });

  it("searchKactl ranks a name prefix before a description match", () => {
    // Dinic by its description, MinCut by its section "Network flow".
    expect(names("fl")).toEqual(["FloydWarshall", "Dinic", "MinCut"]);
    expect(names("suffix")).toEqual(["SuffixArray"]);
  });

  it("searchKactl finds a name in the middle", () => {
    expect(names("warshall")).toEqual(["FloydWarshall"]);
  });

  it("searchKactl matches blurbs without accents", () => {
    expect(names("minimo")).toEqual(["MinCut"]);
    expect(names("MÍNIMO")).toEqual(["MinCut"]);
  });

  it("searchKactl matches topic and section titles", () => {
    expect(names("grafos")).toEqual(["FloydWarshall", "MinCut", "Dinic"]);
    expect(names("network")).toEqual(["MinCut"]);
  });

  it("searchKactl matches every term anywhere", () => {
    expect(names("pattern text")).toEqual(["KMP"]);
    expect(names("pattern zzz")).toEqual([]);
  });

  it("searchKactl orders by rank and keeps data order on ties", () => {
    expect(names("in")).toEqual(["MinCut", "Dinic", "FloydWarshall", "KMP", "SuffixArray"]);
  });

  it("searchKactl returns nothing when nothing matches", () => {
    expect(names("zzzzqqq")).toEqual([]);
  });
});

// T101 AC-5: KACTL quick filters by topic, license and query.

describe("filterKactlRows", () => {
  it("filterKactlRows filters by topic, license and query", () => {
    const mitEntry: KactlFull = {
      ...FLOYD,
      id: "simplex",
      name: "Simplex",
      path: "numerical/Simplex.h",
      topic: "numerical",
      license: "maintainer-permission",
      licenseField: "MIT",
    };
    const customRows = allRows({
      commit: "abc",
      topics: [
        ...DATA.topics,
        { id: "numerical", title: "Numérico", sections: [{ title: "", entries: [mitEntry] }] },
      ],
    });

    expect(filterKactlRows(customRows, {}).length).toBe(6);
    expect(filterKactlRows(customRows, { topic: "graph" }).map((r) => r.entry.name)).toEqual([
      "FloydWarshall",
      "MinCut",
      "Dinic",
    ]);
    expect(
      filterKactlRows(customRows, { license: "maintainer-permission" }).map((r) => r.entry.name),
    ).toEqual(["Simplex"]);
    expect(filterKactlRows(customRows, { license: "link" }).map((r) => r.entry.name)).toEqual([
      "MinCut",
      "SuffixArray",
    ]);
    expect(
      filterKactlRows(customRows, { topic: "graph", license: "CC0", query: "floyd" }).map(
        (r) => r.entry.name,
      ),
    ).toEqual(["FloydWarshall"]);
    expect(availableKactlLicenses(customRows)).toEqual(["CC0", "maintainer-permission", "link"]);
  });
});
