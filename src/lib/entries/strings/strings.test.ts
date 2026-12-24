import { describe, expect, it } from "vitest";
import { libraryEntries } from "../../entries";

const stress = import.meta.glob<string>("../../stress/strings/*.cpp", {
  query: "?raw",
  import: "default",
  eager: true,
});

const ENTRIES = [
  ["kmp", "strings/kmp.cpp", "algorithm"],
  ["z-function", "strings/z-function.cpp", "algorithm"],
  ["string-hashing", "popis", "structure"],
  ["trie", "popis", "structure"],
  ["aho-corasick", "strings/aho-corasick.cpp", "structure"],
  ["suffix-array", "strings/suffix-array.cpp", "algorithm"],
] as const;

const IDS = ENTRIES.map(([id]) => id);

/** What each template must define. */
const DEFINITIONS: Record<(typeof IDS)[number], readonly string[]> = {
  kmp: ["prefixFunction(const S &", "kmpMatches(const S &"],
  "z-function": ["zFunction(const S &", "zMatches(const S &"],
  "string-hashing": ["struct StringHash {", "int lcpLength("],
  trie: ["struct Trie {"],
  "aho-corasick": [
    "struct AhoCorasick {",
    "int add(const S &",
    "void build()",
    "int next(int v, int ch) const",
    "count(const S &",
  ],
  "suffix-array": ["vector<int> suffixArray(const S &", "vector<int> lcpArray(const S &"],
};

const strings = () => libraryEntries.filter((e) => e.group === "strings");

describe("library strings", () => {
  it("strings holds the six entries in page order", () => {
    expect(strings().map((e) => [e.id, e.origin, e.archetype])).toEqual(ENTRIES);
  });

  it("strings templates define their operations", () => {
    const incomplete = IDS.filter((id) => {
      const code = strings().find((e) => e.id === id)?.code ?? "";
      return !DEFINITIONS[id].every((definition) => code.includes(definition));
    });

    expect(incomplete).toEqual([]);
  });

  it("suffix array template carries the LCP array after it", () => {
    const code = strings().find((e) => e.id === "suffix-array")?.code ?? "";

    const suffix = code.indexOf("suffixArray(const S &");
    const lcp = code.indexOf("lcpArray(const S &");

    expect(suffix).toBeGreaterThan(-1);
    expect(lcp).toBeGreaterThan(suffix);
    expect(code.match(/SPDX-License-Identifier/g)).toHaveLength(1);
  });

  it("every strings entry names its own stress test", () => {
    const named = strings().map((e) => [
      e.stress,
      stress[`../../stress/${e.stress}`]?.includes(`#include "strings/${e.id}.cpp"`),
    ]);

    expect(named).toEqual(IDS.map((id) => [`strings/${id}.cpp`, true]));
  });

  it("every strings entry records the output of its example", () => {
    const recorded = strings().filter((e) => e.output.trim() !== "");

    expect(recorded.map((e) => e.id)).toEqual(IDS);
  });
});
