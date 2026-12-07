import { describe, expect, it } from "vitest";
import { entriesOf } from "./langs";
import type { Entry } from "./model";
import { availableTags, availableVersions, filterEntries, normalize, search } from "./search";

// T46 AC-2 & T101 AC-5: pure search and quick filters over title, tags, signature, section, version and judge.

function entry(id: string, fields: Partial<Entry> = {}): Entry {
  return {
    id,
    lang: "cpp",
    section: "io",
    title: id,
    signature: "",
    when: "",
    example: "",
    output: "",
    examples: [],
    explain: "",
    pitfalls: [],
    tags: [],
    ...fields,
  };
}

const CPP = entriesOf("cpp");
const first = (query: string) => search(CPP, query)[0]?.id;

describe("search", () => {
  it.each([
    ["lower", "lower_bound"],
    ["lb", "lower_bound"],
    ["busca binaria", "lower_bound"],
    ["Busca Binária", "lower_bound"],
    ["LOWER_BOUND", "lower_bound"],
    ["upper", "upper_bound"],
    ["priority", "priority_queue"],
    ["heap", "priority_queue"],
    ["popcount", "std_popcount"],
    ["__builtin_popcount", "popcount"],
    ["endl", "endl"],
    ["sort", "sort"],
    ["potencia", "powmod"],
    ["inverso", "modinv"],
    ["mt19937", "mt19937"],
    ["ordered set", "ordered_set"],
    ["ordered", "ordered_set"],
    ["ordered map", "ordered_map"],
    ["ordered multiset", "ordered_multiset"],
    ["int128", "int128"],
    ["anti-hash", "unordered_map"],
    ["npos", "find"],
    ["submascara", "submasks"],
    ["eof", "read_until_eof"],
    ["kmp", "kmp"],
    ["padrão", "kmp"],
    ["prefix function", "kmp"],
    ["rope", "rope"],
    ["find first", "bitset_find_first"],
    ["boyer", "boyer_moore_searcher"],
    ["função z", "z_function"],
    ["midpoint", "midpoint"],
    ["partition_point", "partition_point"],
    ["trie", "pbds_trie"],
    ["cc_hash_table", "cc_hash_table"],
  ])("search finds %s first: %s", (query, id) => {
    expect(first(query)).toBe(id);
  });

  it("search ranks a title match above a signature match", () => {
    const sig = entry("a", { title: "alpha", signature: "vector<int> beta" });
    const title = entry("b", { title: "beta" });
    const inside = entry("c", { title: "alphabeta" });
    const tag = entry("d", { title: "delta", tags: ["beta"] });
    expect(search([sig, inside, tag, title], "beta").map((e) => e.id)).toEqual([
      "b",
      "c",
      "d",
      "a",
    ]);
  });

  it("search keeps the input order between equal ranks", () => {
    const one = entry("one", { title: "set" });
    const two = entry("two", { title: "set" });
    expect(search([two, one], "set").map((e) => e.id)).toEqual(["two", "one"]);
  });

  it("search requires every term", () => {
    const both = entry("both", { title: "map", tags: ["hash"] });
    const one = entry("one", { title: "map" });
    expect(search([one, both], "hash map").map((e) => e.id)).toEqual(["both"]);
    expect(search([one, both], "zzz")).toEqual([]);
  });

  it("search ignores accents and case", () => {
    const e = entry("pot", { title: "Potência modular" });
    expect(search([e], "POTENCIA").map((x) => x.id)).toEqual(["pot"]);
    expect(search([e], "potência").map((x) => x.id)).toEqual(["pot"]);
  });

  it("search with a blank query returns every entry in order", () => {
    const list = [entry("x"), entry("y")];
    expect(search(list, "   ")).toEqual(list);
  });

  it("normalize drops accents, case and extra spaces", () => {
    expect(normalize("  Ação  ÚNICA ")).toBe("acao unica");
  });
});

// T62 AC-4: the search also covers `when`, at the lowest rank (ADR-T62-1).

describe("search over when", () => {
  it("search finds an entry by a word of its when", () => {
    const w = entry("w", { title: "alpha", when: "Use para contar Inversões." });
    const other = entry("other", { title: "beta" });
    expect(search([other, w], "inversoes").map((e) => e.id)).toEqual(["w"]);
  });

  it("search ranks a signature match above a when match", () => {
    const byWhen = entry("byWhen", { title: "alpha", when: "zebra" });
    const bySignature = entry("bySignature", { title: "beta", signature: "zebra()" });
    expect(search([byWhen, bySignature], "zebra").map((e) => e.id)).toEqual([
      "bySignature",
      "byWhen",
    ]);
  });

  it("search matches terms split between title and when", () => {
    const both = entry("both", { title: "map", when: "Chave com hash próprio." });
    const one = entry("one", { title: "map" });
    expect(search([one, both], "map hash proprio").map((e) => e.id)).toEqual(["both"]);
  });
});

// T101 AC-5: quick filters by topic, tag, version and WF badge.

describe("filterEntries", () => {
  it("filterEntries filters by section, tag, since, judgeOnly and query", () => {
    const a = entry("a", {
      section: "containers",
      title: "vector",
      tags: ["sequencia"],
      since: "C++11",
    });
    const b = entry("b", {
      section: "algorithms",
      title: "ranges_sort",
      tags: ["ordenacao"],
      since: "C++20",
      judge: true,
    });
    const c = entry("c", {
      section: "algorithms",
      title: "sort",
      tags: ["ordenacao"],
      since: "C++11",
    });
    const list = [a, b, c];

    expect(filterEntries(list, {}).map((e) => e.id)).toEqual(["a", "b", "c"]);
    expect(filterEntries(list, { section: "algorithms" }).map((e) => e.id)).toEqual(["b", "c"]);
    expect(filterEntries(list, { tag: "ordenacao" }).map((e) => e.id)).toEqual(["b", "c"]);
    expect(filterEntries(list, { since: "C++20" }).map((e) => e.id)).toEqual(["b"]);
    expect(filterEntries(list, { judgeOnly: true }).map((e) => e.id)).toEqual(["b"]);
    expect(filterEntries(list, { section: "algorithms", query: "sort" }).map((e) => e.id)).toEqual([
      "c",
      "b",
    ]);
    expect(filterEntries(list, { section: "containers", judgeOnly: true })).toEqual([]);
  });

  it("availableVersions and availableTags list sorted distinct values", () => {
    const pyList = [
      entry("a", { lang: "py", since: "Python 3.10", tags: ["z", "a"] }),
      entry("b", { lang: "py", since: "Python 3.8", tags: ["a", "m"] }),
      entry("c", { lang: "py", since: "Python 3.9", tags: [] }),
      entry("d", { lang: "py", tags: ["m"] }),
    ];
    expect(availableVersions(pyList)).toEqual(["Python 3.8", "Python 3.9", "Python 3.10"]);
    expect(availableTags(pyList)).toEqual(["a", "m", "z"]);

    const cppVersions = availableVersions(CPP);
    expect(cppVersions).toEqual(["C++11", "C++14", "C++17", "C++20", "C++23"]);
    expect(availableTags(CPP).length).toBeGreaterThan(5);

    const mixed = [
      entry("m1", { since: "py3.10" }),
      entry("m2", { since: "cpp20" }),
      entry("m3", { since: "py3.8" }),
      entry("m4", { since: "py3.8a" }),
      entry("m5", { since: "01" }),
      entry("m6", { since: "1" }),
    ];
    expect(availableVersions(mixed)).toEqual(["01", "1", "cpp20", "py3.8", "py3.8a", "py3.10"]);
  });
});
