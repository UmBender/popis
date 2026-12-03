import { describe, expect, it } from "vitest";
import { entriesOf } from "./langs";
import type { Entry, Lang } from "./model";

// T62 AC-3: the 24 entries of the approved list and the redone rope follow the new
// standard: when to use, full examples with recorded outputs, and how it works (ADR-T62-1).

type Row = readonly [ref: string, section: string, title: string, pair: string | null];

/** The approved list of 2026-12-02: ref, section, title and pair. */
const T62: readonly Row[] = [
  [
    "cpp/struct_constructor",
    "types",
    "struct com construtor e lista de inicialização",
    "py/dataclass",
  ],
  ["cpp/operator_compare", "types", "operator< e operator== (e <=> do C++20)", "py/total_ordering"],
  [
    "cpp/operator_arith",
    "types",
    "operator+, +=, - e * (ponto, vetor, matriz)",
    "py/arith_dunders",
  ],
  [
    "cpp/operator_stream",
    "types",
    "operator<< e >> para ler e imprimir struct",
    "py/class_init_repr",
  ],
  ["cpp/templates", "types", "Templates de função e de classe (requires)", null],
  ["cpp/const_ref", "types", "Referências e const& (passar sem copiar)", null],
  ["cpp/functor", "containers", "operator() (functor) como comparador", null],
  ["cpp/set_map_comparator", "containers", "Comparador para set e map", null],
  ["cpp/pq_comparator", "containers", "Comparador para priority_queue", null],
  [
    "cpp/custom_hash",
    "containers",
    "Hash personalizado para unordered_map e unordered_set",
    "py/hash_dunder",
  ],
  [
    "cpp/iterator_invalidation",
    "containers",
    "Invalidação de iteradores (push_back, erase em laço)",
    null,
  ],
  ["cpp/emplace_back", "containers", "emplace_back contra push_back", null],
  ["cpp/auto_ref_capture", "extras", "auto&, for com referência e captura de lambda", null],
  ["cpp/std_function", "extras", "std::function e recursão com lambda", null],
  ["py/class_init_repr", "structures", "Classe com __init__ e __repr__", "cpp/operator_stream"],
  ["py/slots", "structures", "__slots__", null],
  [
    "py/hash_dunder",
    "structures",
    "__hash__ e __eq__: classe como chave de dict e set",
    "cpp/custom_hash",
  ],
  [
    "py/arith_dunders",
    "structures",
    "__add__, __sub__, __mul__ e __neg__ (ponto, vetor, matriz)",
    "cpp/operator_arith",
  ],
  ["py/container_dunders", "structures", "__getitem__, __len__ e __iter__", null],
  ["py/dataclass", "structures", "dataclass (order=True, frozen=True)", "cpp/struct_constructor"],
  ["py/namedtuple", "structures", "namedtuple e typing.NamedTuple", null],
  [
    "py/total_ordering",
    "sorting",
    "__lt__ e __eq__ com functools.total_ordering",
    "cpp/operator_compare",
  ],
  ["py/generators_yield", "iter_func", "Geradores com yield e yield from", null],
  ["py/genexpr_next", "iter_func", "Generator expression contra lista e next() com padrão", null],
];

/** What each list item asks to show: text found in the short or a full example. */
const COVERS: Readonly<Record<string, readonly string[]>> = {
  "cpp/struct_constructor": ["struct ", ") : "],
  "cpp/operator_compare": ["operator<", "operator==", "<=>"],
  "cpp/operator_arith": ["operator+", "operator+=", "operator-", "operator*"],
  "cpp/operator_stream": ["operator<<", "operator>>", "ostream&", "istream&"],
  "cpp/templates": ["template", "typename T", "requires"],
  "cpp/const_ref": ["const vector<int>&"],
  "cpp/functor": ["operator()"],
  "cpp/set_map_comparator": ["set<", "map<", "struct ", "[]("],
  "cpp/pq_comparator": ["priority_queue<", "greater<", "struct ", "[]("],
  "cpp/custom_hash": ["splitmix64", "unordered_map<", "unordered_set<", "pair<"],
  "cpp/iterator_invalidation": ["push_back(", ".erase(it)"],
  "cpp/emplace_back": ["emplace_back(", "push_back("],
  "cpp/auto_ref_capture": ["auto&", "[&]", "[=]"],
  "cpp/std_function": ["function<"],
  "cpp/rope": ["#include <ext/rope>", ".insert(", ".erase(", ".substr("],
  "py/class_init_repr": ["def __init__(self", "def __repr__(self"],
  "py/slots": ["__slots__"],
  "py/hash_dunder": ["def __hash__(self", "def __eq__(self"],
  "py/arith_dunders": [
    "def __add__(self",
    "def __sub__(self",
    "def __mul__(self",
    "def __neg__(self",
  ],
  "py/container_dunders": ["def __getitem__(self", "def __len__(self", "def __iter__(self"],
  "py/dataclass": ["@dataclass(", "order=True", "frozen=True"],
  "py/namedtuple": ["namedtuple(", "NamedTuple"],
  "py/total_ordering": ["total_ordering", "def __lt__(self", "def __eq__(self"],
  "py/generators_yield": ["yield ", "yield from"],
  "py/genexpr_next": ["next(", "sum("],
};

const GCC_ROPE = "https://gcc.gnu.org/onlinedocs/libstdc++/manual/ext_sgi.html";

const ALL: readonly Entry[] = [...entriesOf("cpp"), ...entriesOf("py")];
const byRef = new Map(ALL.map((e) => [`${e.lang}/${e.id}`, e]));
const get = (ref: string): Entry | undefined => byRef.get(ref);
const codeOf = (e: Entry | undefined): string =>
  [e?.example ?? "", ...(e?.examples ?? []).map((x) => x.code)].join("\n");

describe("T62 entries", () => {
  it("the T62 entries exist with their section and title", () => {
    expect(T62).toHaveLength(24);
    const langs = T62.map(([ref]) => ref.split("/")[0] as Lang);
    expect(langs.filter((l) => l === "cpp")).toHaveLength(14);
    expect(langs.filter((l) => l === "py")).toHaveLength(10);
    for (const [ref, section, title] of T62) {
      const e = get(ref);
      expect(e, ref).toBeDefined();
      expect(e?.section, ref).toBe(section);
      expect(e?.title, ref).toBe(title);
    }
  });

  it("every T62 entry and rope has when, a full example and explain", () => {
    for (const ref of [...T62.map(([r]) => r), "cpp/rope"]) {
      const e = get(ref);
      expect(e?.when?.length ?? 0, ref).toBeGreaterThan(0);
      expect(e?.examples?.length ?? 0, ref).toBeGreaterThanOrEqual(1);
      expect(e?.explain?.length ?? 0, ref).toBeGreaterThan(0);
      expect(e?.judge, ref).toBeUndefined();
    }
  });

  it("every T62 entry shows what its list item asks", () => {
    expect(Object.keys(COVERS).sort()).toEqual([...T62.map(([r]) => r), "cpp/rope"].sort());
    for (const [ref, needles] of Object.entries(COVERS)) {
      const code = codeOf(get(ref));
      for (const needle of needles) expect(code, `${ref}: ${needle}`).toContain(needle);
    }
  });

  it("T62 pairs point to their counterpart", () => {
    for (const [ref, , , pair] of T62) {
      if (pair === null) expect(get(ref)?.pair, ref).toBeUndefined();
      else expect(get(ref)?.pair, ref).toBe(pair);
    }
  });

  it("rope links to the GCC manual and explains the block tree", () => {
    const rope = get("cpp/rope");
    expect(rope?.link).toBe(GCC_ROPE);
    expect(rope?.explain).toContain("árvore");
    expect(rope?.explain).toContain("O(log n)");
    const full = (rope?.examples ?? []).map((x) => x.code).join("\n");
    expect(full).toContain("#include <ext/rope>");
    expect(full).toMatch(/=\s*r\s*;/);
  });

  it("std_function points to the recursive lambda entry", () => {
    const title = get("cpp/lambda_rec")?.title;
    expect(title).toBe("Lambda recursiva");
    expect(get("cpp/std_function")?.explain).toContain(title);
  });

  it("dataclass stays on Python 3.9 and warns about slots=True", () => {
    const dc = get("py/dataclass");
    expect(dc?.since).toBeUndefined();
    expect(dc?.judge).toBeUndefined();
    const text = [...(dc?.pitfalls ?? []), dc?.explain ?? ""].join("\n");
    expect(text).toContain("slots=True");
    expect(text).toContain("3.10");
    expect(codeOf(dc)).not.toMatch(/slots\s*=/);
  });

  it("operator_stream reads its first full example from the input", () => {
    const input = get("cpp/operator_stream")?.examples?.[0]?.input;
    expect(input?.trim().length ?? 0).toBeGreaterThan(0);
  });
});
