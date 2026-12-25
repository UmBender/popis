import { describe, expect, it } from "vitest";
import { layoutDiagram } from "../../../ref/visualLayout";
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
  ["manacher", "popis", "algorithm"],
  ["suffix-automaton", "popis", "structure"],
  ["min-rotation", "popis", "algorithm"],
  ["lyndon", "popis", "algorithm"],
  ["palindromic-tree", "popis", "structure"],
  ["longest-common-substring", "popis", "algorithm"],
  ["suffix-tree", "popis", "structure"],
  ["string-runs", "popis", "algorithm"],
  ["concat-hash", "popis", "structure"],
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
  manacher: [
    "struct Manacher {",
    "vector<int> odd, even",
    "bool isPalindrome(int l, int r) const",
    "pair<int, int> longest() const",
  ],
  "suffix-automaton": [
    "struct SuffixAutomaton {",
    "bool contains(const string &",
    "int occurrences(const string &",
    "long long distinctSubstrings() const",
  ],
  "min-rotation": ["int minRotation(const string &s)"],
  lyndon: ["vector<int> lyndonFactorization(const string &s)"],
  "palindromic-tree": [
    "struct PalindromicTree {",
    "struct Node {",
    "int add(char c)",
    "vector<int> occurrences() const",
  ],
  "longest-common-substring": [
    "struct CommonSubstring {",
    "CommonSubstring longestCommonSubstring(const string &a, const string &b)",
  ],
  "suffix-tree": [
    "struct SuffixTree {",
    "struct Node {",
    "bool contains(const string &t) const",
    "vector<int> occurrences(const string &t) const",
  ],
  "string-runs": ["struct Run {", "vector<Run> stringRuns(const string &s)"],
  "concat-hash": [
    "struct ConcatHash {",
    "ConcatHash operator+(const ConcatHash &",
    "bool operator==(const ConcatHash &",
  ],
};

const ADDED = ENTRIES.filter(([id]) => id === "manacher" || id === "suffix-automaton");

/** What each T190 example must call. */
const T190_CALLS = [
  ["min-rotation", [/\bminRotation\(/]],
  ["lyndon", [/\blyndonFactorization\(/]],
  ["palindromic-tree", [/\bPalindromicTree\b/, /\.add\(/, /\.occurrences\(\)/]],
  ["longest-common-substring", [/\blongestCommonSubstring\(/]],
] as const;

const T190 = ENTRIES.filter(([id]) => T190_CALLS.some(([added]) => added === id));

const T190_TEXT = [
  ["min-rotation", /circular/i],
  ["min-rotation", /periódic/i],
  ["min-rotation", /vazi[ao]/i],
  ["lyndon", /não crescente/i],
  ["lyndon", /únic[ao]/i],
  ["lyndon", /menor rotação/i],
  ["lyndon", /menor sufixo/i],
  ["lyndon", /vazi[ao]/i],
  ["palindromic-tree", /no máximo `?n`? palíndromos distintos/i],
  ["palindromic-tree", /duas raízes/i],
  ["palindromic-tree", /ordem inversa/i],
  ["palindromic-tree", /manacher/i],
  ["longest-common-substring", /subsequência/i],
  ["longest-common-substring", /autômato de sufixos|suffix-automaton/i],
  ["longest-common-substring", /suffix-array/i],
  ["longest-common-substring", /hash/i],
] as const;

/** What each T191 example must call. */
const T191_CALLS = [
  ["suffix-tree", [/\bSuffixTree\b/, /\.contains\(/, /\.occurrences\(/]],
  ["string-runs", [/\bstringRuns\(/]],
  ["concat-hash", [/\bConcatHash\b/, / \+ /, /==/]],
] as const;

const T191 = ENTRIES.filter(([id]) => T191_CALLS.some(([added]) => added === id));

const T191_TEXT = [
  ["suffix-tree", /memória/i],
  ["suffix-tree", /suffix-array/i],
  ["suffix-tree", /\bLCP\b/],
  ["suffix-tree", /prefixo de outro/i],
  ["suffix-tree", /`?suffix-array`? basta/i],
  ["string-runs", /no máximo `?n`? runs/i],
  ["string-runs", /quadrados/i],
  ["string-runs", /aaaa/],
  ["string-runs", /\bkmp\b/i],
  ["concat-hash", /monoide/i],
  ["concat-hash", /segtree/i],
  ["concat-hash", /letra que muda|muda uma letra|troca de letra/i],
  ["concat-hash", /base aleatória/i],
  ["concat-hash", /string-hashing/i],
] as const;

const strings = () => libraryEntries.filter((e) => e.group === "strings");

const textOf = (id: string) => {
  const entry = strings().find((e) => e.id === id);
  return [entry?.when, entry?.whenNot, entry?.io, ...(entry?.pitfalls ?? [])].join("\n");
};

describe("library strings", () => {
  it("strings holds the fifteen entries in page order", () => {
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

  it.each(ADDED)("T167 AC-1 entry %s defines its template", (id, origin, archetype) => {
    const entry = strings().find((e) => e.id === id);

    expect(entry).toMatchObject({ origin, archetype });
    expect(DEFINITIONS[id].filter((definition) => !entry?.code.includes(definition))).toEqual([]);
  });

  it.each([
    ["manacher", 0],
    ["suffix-automaton", 1],
  ] as const)("T167 AC-2 entry %s has a visual that fits 390 px", (id, atLeast) => {
    const entry = strings().find((e) => e.id === id);
    const diagrams = (entry?.visuals ?? []).flatMap((block) =>
      block.kind === "diagram" ? [block.diagram] : [],
    );

    expect(entry).toBeDefined();
    expect(entry!.visuals.length).toBeGreaterThan(0);
    expect(diagrams.length).toBeGreaterThanOrEqual(atLeast);
    for (const diagram of diagrams) {
      expect(layoutDiagram(diagram).width).toBeLessThanOrEqual(390);
    }
  });

  it.each(T190)("T190 AC-1 entry %s defines its template", (id, origin, archetype) => {
    const entry = strings().find((e) => e.id === id);

    expect(entry).toMatchObject({ origin, archetype });
    expect(DEFINITIONS[id].filter((definition) => !entry?.code.includes(definition))).toEqual([]);
  });

  it.each(T190_CALLS)("T190 AC-1 entry %s example calls its template", (id, calls) => {
    const code = strings().find((e) => e.id === id)?.example.code ?? "";

    expect(calls.filter((call) => !call.test(code))).toEqual([]);
  });

  it("T190 AC-1 longest-common-substring embeds the suffix automaton", () => {
    const code = strings().find((e) => e.id === "longest-common-substring")?.code ?? "";

    expect(code).toContain("struct SuffixAutomaton {");
    expect(code.match(/SPDX-License-Identifier/g)).toHaveLength(1);
  });

  it.each([
    ["min-rotation", 0],
    ["lyndon", 0],
    ["palindromic-tree", 1],
    ["longest-common-substring", 0],
  ] as const)("T190 AC-2 entry %s has a visual that fits 390 px", (id, atLeast) => {
    const entry = strings().find((e) => e.id === id);
    const diagrams = (entry?.visuals ?? []).flatMap((block) =>
      block.kind === "diagram" ? [block.diagram] : [],
    );

    expect(entry).toBeDefined();
    expect(entry!.visuals.length).toBeGreaterThan(0);
    expect(diagrams.length).toBeGreaterThanOrEqual(atLeast);
    for (const diagram of diagrams) {
      expect(layoutDiagram(diagram).width).toBeLessThanOrEqual(390);
    }
  });

  it.each(T190_TEXT)("T190 AC-2 entry %s text covers %s", (id, topic) => {
    expect(textOf(id)).toMatch(topic);
  });

  it.each(T191)("T191 AC-1 entry %s defines its template", (id, origin, archetype) => {
    const entry = strings().find((e) => e.id === id);

    expect(entry).toMatchObject({ origin, archetype });
    expect(DEFINITIONS[id].filter((definition) => !entry?.code.includes(definition))).toEqual([]);
  });

  it.each(T191_CALLS)("T191 AC-1 entry %s example calls its template", (id, calls) => {
    const code = strings().find((e) => e.id === id)?.example.code ?? "";

    expect(calls.filter((call) => !call.test(code))).toEqual([]);
  });

  it("T191 AC-1 suffix-tree embeds the suffix array", () => {
    const code = strings().find((e) => e.id === "suffix-tree")?.code ?? "";

    expect(code).toContain("suffixArray(const S &");
    expect(code).toContain("lcpArray(const S &");
    expect(code.match(/SPDX-License-Identifier/g)).toHaveLength(1);
  });

  it.each([
    ["suffix-tree", 1],
    ["string-runs", 0],
    ["concat-hash", 0],
  ] as const)("T191 AC-2 entry %s has a visual that fits 390 px", (id, atLeast) => {
    const entry = strings().find((e) => e.id === id);
    const diagrams = (entry?.visuals ?? []).flatMap((block) =>
      block.kind === "diagram" ? [block.diagram] : [],
    );

    expect(entry).toBeDefined();
    expect(entry!.visuals.length).toBeGreaterThan(0);
    expect(diagrams.length).toBeGreaterThanOrEqual(atLeast);
    for (const diagram of diagrams) {
      expect(layoutDiagram(diagram).width).toBeLessThanOrEqual(390);
    }
  });

  it.each(T191_TEXT)("T191 AC-2 entry %s text covers %s", (id, topic) => {
    expect(textOf(id)).toMatch(topic);
  });
});
