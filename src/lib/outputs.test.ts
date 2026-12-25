import { describe, expect, it } from "vitest";
import { layoutDiagram } from "../ref/visualLayout";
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

// id, contract signatures, calls the example makes, alternative named in `whenNot`
const T164 = [
  [
    "dsu-rollback",
    [
      "struct DsuRollback",
      "DsuRollback(int ",
      "int find(int x) const",
      "bool unite(int a, int b)",
      "int size(int v) const",
      "int snapshot() const",
      "void rollback(int s)",
    ],
    [".unite(", ".snapshot(", ".rollback("],
    "`dsu`",
  ],
  [
    "fenwick-2d",
    [
      "template <class T = long long> struct Fenwick2D",
      "Fenwick2D(int ",
      "void add(int x, int y, T v)",
      "T sum(int x, int y) const",
      "T sum(int x1, int y1, int x2, int y2) const",
    ],
    [".add(", ".sum("],
    "`fenwick-tree`",
  ],
  [
    "treap",
    [
      "template <class T = long long> struct Treap",
      "Treap(const vector<T> &",
      "void insert(int i, T v)",
      "void erase(int i)",
      "void reverse(int l, int r)",
      "T sum(int l, int r)",
      "int size() const",
      "vector<T> values()",
      "mt19937_64",
    ],
    [".insert(", ".erase(", ".reverse(", ".sum("],
    "`lazy-segtree`",
  ],
  [
    "line-container",
    ["struct LineContainer", "void add(long long k, long long m)", "long long query(long long x)"],
    [".add(", ".query("],
    "`li-chao`",
  ],
] as const;

// id, contract signatures, calls the example makes
const T172 = [
  [
    "dsu-potential",
    [
      "template <bool XOR = false> struct PotentialDsu",
      "PotentialDsu(int ",
      "int find(int x)",
      "bool unite(int u, int v, long long w)",
      "optional<long long> diff(int u, int v)",
    ],
    [".unite(", ".diff(", "PotentialDsu<true>"],
  ],
  [
    "dsu-range",
    [
      "struct RangeDsu",
      "RangeDsu(int ",
      "void unite(int a, int b, int len, F",
      "int find(int x)",
      "bool same(int x, int y)",
    ],
    [".unite(", ".same("],
  ],
  [
    "interval-set",
    [
      "template <class T = long long> struct IntervalSet",
      "void add(T l, T r)",
      "void remove(T l, T r)",
      "bool contains(T x) const",
      "T total() const",
      "vector<pair<T, T>> intervals() const",
    ],
    [".add(", ".remove(", ".contains(", ".total()", ".intervals()"],
  ],
  [
    "interval-map",
    [
      "template <class T = long long> struct IntervalMap",
      "IntervalMap(int n, T x)",
      "void assign(int l, int r, T x)",
      "T get(int i) const",
      "void forEach(int l, int r, F f) const",
    ],
    [".assign(", ".get(", ".forEach("],
  ],
  [
    "monoid-deque",
    [
      "template <class T, T (*op)(T, T), T (*e)()> struct MonoidDeque",
      "void pushBack(const T &x)",
      "void pushFront(const T &x)",
      "void popBack()",
      "void popFront()",
      "T query() const",
      "int size() const",
    ],
    [".pushBack(", ".pushFront(", ".popBack()", ".popFront()", ".query()"],
  ],
] as const;

// id, topic, where to look, literal parts
const T172_TEXT = [
  ["dsu-potential", "parity and bipartiteness", "text", ["paridade", "bipart", "XOR = true"]],
  ["dsu-potential", "the direction of w", "text", ["a[v] − a[u] = w"]],
  ["dsu-potential", "the unweighted alternative", "whenNot", ["`dsu`"]],
  ["dsu-range", "one DSU per power of two", "text", ["potência de 2", "O(n log n)"]],
  ["dsu-range", "overlapping ranges", "text", ["sobrep"]],
  ["dsu-range", "the single union alternative", "whenNot", ["`dsu`"]],
  ["interval-set", "touching and empty intervals", "text", ["encostados", "vazio"]],
  ["interval-set", "amortized cost", "text", ["amortizad"]],
  ["interval-set", "the value per stretch alternative", "whenNot", ["`interval-map`"]],
  ["interval-map", "amortized cost of assign", "text", ["O(log n) amortizado"]],
  ["interval-map", "linear forEach", "text", ["forEach", "O(n)"]],
  ["interval-map", "equal neighbours", "text", ["separados"]],
  ["monoid-deque", "the law of op", "text", ["associativa", "comutativa"]],
  ["monoid-deque", "sliding window uses", "text", ["janela deslizante", "gcd", "composição"]],
  ["monoid-deque", "the static alternative", "whenNot", ["`sparse-table`"]],
] as const;

// id, contract signatures, calls the example makes
const T173 = [
  [
    "max-add-segtree",
    [
      "struct MaxAddSegtree",
      "MaxAddSegtree(int ",
      "void add(int l, int r, long long v)",
      "long long max(int l, int r) const",
    ],
    [".add(", ".max("],
  ],
  [
    "segtree-beats",
    [
      "struct SegtreeBeats",
      "SegtreeBeats(const vector<long long> &",
      "void chmin(int l, int r, long long x)",
      "void chmax(int l, int r, long long x)",
      "void add(int l, int r, long long x)",
      "long long sum(int l, int r)",
      "long long min(int l, int r)",
      "long long max(int l, int r)",
    ],
    [".chmin(", ".chmax(", ".add(", ".sum(", ".min(", ".max("],
  ],
  [
    "dynamic-segtree-beats",
    [
      "struct DynamicSegtreeBeats",
      "DynamicSegtreeBeats(long long lo, long long hi)",
      "void chmin(long long l, long long r, long long x)",
      "void chmax(long long l, long long r, long long x)",
      "void add(long long l, long long r, long long x)",
      "long long sum(long long l, long long r)",
      "long long min(long long l, long long r)",
      "long long max(long long l, long long r)",
    ],
    [".chmin(", ".chmax(", ".add(", ".sum(", ".min(", ".max("],
  ],
  [
    "rollback-segtree",
    [
      "struct RollbackSegtree",
      "RollbackSegtree(const vector<long long> &",
      "void chmax(int l, int r, long long x)",
      "long long min(int l, int r) const",
      "int snapshot() const",
      "void rollback(int s)",
    ],
    [".chmax(", ".min(", ".snapshot()", ".rollback("],
  ],
] as const;

// id, topic, where to look, literal parts
const T173_TEXT = [
  ["max-add-segtree", "the short version to type", "text", ["curta"]],
  ["max-add-segtree", "the empty interval", "text", ["vazio"]],
  ["max-add-segtree", "the other operations alternative", "whenNot", ["`lazy-segtree`"]],
  ["segtree-beats", "the stop condition", "text", ["parada", "segundo máximo estrito"]],
  ["segtree-beats", "amortized cost with add", "text", ["O(log² n)", "amortizad", "add"]],
  [
    "segtree-beats",
    "the alternative without chmin and chmax",
    "whenNot",
    ["chmin", "chmax", "`lazy-segtree`"],
  ],
  ["dynamic-segtree-beats", "memory per operation", "text", ["O(q log C)"]],
  ["dynamic-segtree-beats", "the sum limit", "text", ["soma", "long long"]],
  [
    "dynamic-segtree-beats",
    "the known positions alternative",
    "whenNot",
    ["comprim", "`segtree-beats`"],
  ],
  ["rollback-segtree", "divide and conquer over time", "text", ["divisão e conquista no tempo"]],
  ["rollback-segtree", "queries outside the history", "text", ["não escreve", "histórico"]],
  ["rollback-segtree", "the memory of saved nodes", "text", ["nós salvos"]],
  ["rollback-segtree", "the alternative without undo", "whenNot", ["`lazy-segtree`"]],
] as const;

// id, contract signatures, calls the example makes
const T174 = [
  [
    "prefix-sum-2d",
    [
      "struct PrefixSum2D",
      "PrefixSum2D(const vector<vector<T>> &",
      "T sum(int x1, int y1, int x2, int y2) const",
    ],
    ["PrefixSum2D<", ".sum("],
  ],
  [
    "suffix-max",
    ["struct SuffixMax", "void add(K k, V v)", "optional<V> query(K k) const"],
    ["SuffixMax<", ".add(", ".query("],
  ],
  [
    "fenwick-2d-offline",
    [
      "struct OfflineFenwick2D",
      "OfflineFenwick2D(const vector<pair<long long, long long>> &",
      "void add(long long x, long long y, T v)",
      "T sum(long long x, long long y) const",
      "T sum(long long x1, long long y1, long long x2, long long y2) const",
    ],
    ["OfflineFenwick2D<", ".add(", ".sum("],
  ],
  [
    "cartesian-tree",
    ["vector<int> cartesianTree(const vector<T> &", "class Cmp = less<T>"],
    ["cartesianTree("],
  ],
  [
    "xor-trie",
    [
      "int B = 30",
      "struct XorTrie",
      "void insert(long long x)",
      "bool erase(long long x)",
      "int size() const",
      "long long minXor(long long x) const",
      "long long maxXor(long long x) const",
      "long long kth(long long x, int k) const",
      "int countLess(long long x, long long y) const",
    ],
    ["XorTrie<", ".insert(", ".erase(", ".size()", ".minXor(", ".maxXor(", ".kth(", ".countLess("],
  ],
] as const;

// id, topic, where to look, literal parts
const T174_TEXT = [
  ["prefix-sum-2d", "the four corners", "text", ["inclusão e exclusão", "quatro cantos"]],
  ["prefix-sum-2d", "the empty matrix", "text", ["vazia"]],
  ["prefix-sum-2d", "the updates alternative", "whenNot", ["atualiza", "`fenwick-2d`"]],
  ["suffix-max", "the Pareto front", "text", ["Pareto", "`map`"]],
  ["suffix-max", "amortized removals", "text", ["amortizad", "remo"]],
  ["suffix-max", "prefixes by negated keys", "text", ["prefixo", "negue a chave"]],
  ["suffix-max", "the any interval alternative", "whenNot", ["`segtree`"]],
  ["fenwick-2d-offline", "large coordinates", "text", ["1e9", "O(n log n)"]],
  ["fenwick-2d-offline", "unregistered points", "text", ["não registrado", "erro de uso"]],
  ["fenwick-2d-offline", "the small grid alternative", "whenNot", ["`fenwick-2d`"]],
  ["cartesian-tree", "range minimum and LCA", "text", ["mínimo de intervalo", "LCA"]],
  ["cartesian-tree", "ties", "text", ["empate"]],
  ["cartesian-tree", "the empty vector", "text", ["vazio"]],
  ["cartesian-tree", "the query only alternative", "whenNot", ["`sparse-table`"]],
  ["xor-trie", "the XOR of a pair", "text", ["XOR de um par"]],
  ["xor-trie", "the subset alternative", "whenNot", ["subconjunto", "`xor-basis`"]],
  ["xor-trie", "memory and 64-bit keys", "text", ["B · n", "B = 63", "long long"]],
] as const;

// id, contract signatures, calls the example makes
const T175 = [
  [
    "wavelet-matrix",
    [
      "struct WaveletMatrix",
      "WaveletMatrix(const vector<long long> &",
      "long long kth(int l, int r, int k) const",
      "int countLess(int l, int r, long long x) const",
      "int countEqual(int l, int r, long long x) const",
      "long long prev(int l, int r, long long x) const",
      "long long next(int l, int r, long long x) const",
    ],
    ["WaveletMatrix ", ".kth(", ".countLess(", ".countEqual(", ".prev(", ".next("],
  ],
  [
    "wavelet-rectangle",
    [
      "struct WaveletRectangle",
      "WaveletRectangle(const vector<long long> &",
      "void add(int i, long long v)",
      "long long sum(int l, int r, long long lo, long long hi) const",
    ],
    ["WaveletRectangle ", ".add(", ".sum("],
  ],
  [
    "persistent-treap",
    [
      "template <class T> struct PersistentTreap",
      "int build(const vector<T> &",
      "pair<int, int> split(int t, int k)",
      "int merge(int a, int b)",
      "T get(int t, int i) const",
      "int size(int t) const",
      "vector<T> values(int t) const",
    ],
    ["PersistentTreap<", ".build(", ".split(", ".merge(", ".get(", ".size(", ".values("],
  ],
  [
    "static-cht",
    [
      "struct StaticCht",
      "struct Piece",
      "StaticCht(vector<pair<long long, long long>>",
      "long long query(long long x) const",
      "const vector<Piece> &pieces() const",
      "__int128",
    ],
    ["StaticCht ", ".query(", ".pieces()"],
  ],
] as const;

// id, topic, where to look, literal parts
const T175_TEXT = [
  [
    "wavelet-matrix",
    "the cost against the merge sort tree",
    "text",
    ["O(log C)", "O(log² n)", "`merge-sort-tree`"],
  ],
  ["wavelet-matrix", "negative values", "text", ["comprim", "negativ"]],
  ["wavelet-matrix", "the static vector", "text", ["estático"]],
  ["wavelet-rectangle", "one BIT per level", "text", ["BIT por nível"]],
  ["wavelet-rectangle", "fixed values", "text", ["valores", "fixos", "pesos"]],
  ["wavelet-rectangle", "the unweighted alternative", "whenNot", ["peso", "`wavelet-matrix`"]],
  ["persistent-treap", "copy and paste", "text", ["copiar e colar", "própria sequência"]],
  ["persistent-treap", "choosing by size", "text", ["por tamanho", "prioridade"]],
  ["persistent-treap", "memory per operation", "text", ["O(log n) por operação"]],
  ["persistent-treap", "the no versions alternative", "whenNot", ["`treap`"]],
  ["static-cht", "lines known beforehand", "text", ["conhecidas antes"]],
  ["static-cht", "equal slopes", "text", ["inclinações iguais"]],
  ["static-cht", "floor division", "text", ["piso", "negativ"]],
  ["static-cht", "the insertions alternative", "whenNot", ["`line-container`"]],
] as const;

// id, contract signatures, calls the example makes
const T176 = [
  [
    "ordered-set",
    [
      "using OrderedSet = tree<K, null_type",
      "using OrderedMap = tree<K, V",
      "rb_tree_tag",
      "tree_order_statistics_node_update",
    ],
    ["OrderedSet<", "OrderedMap<", ".order_of_key(", ".find_by_order("],
  ],
  [
    "hash-map",
    [
      "struct SeededHash",
      "chrono::steady_clock",
      "size_t operator()(uint64_t x) const",
      "size_t operator()(const pair<A, B> &",
      "using HashMap = gp_hash_table<K, V, SeededHash>",
    ],
    ["HashMap<", "pair<", ".find(", ".erase("],
  ],
  [
    "mergeable-heap",
    [
      "template <class T, class Cmp = less<T>>",
      "struct MergeableHeap",
      "pairing_heap_tag",
      "Handle push(const T &v)",
      "const T &top() const",
      "void pop()",
      "void modify(Handle h, const T &v)",
      "void erase(Handle h)",
      "void join(MergeableHeap &other)",
      "int size() const",
      "bool empty() const",
    ],
    ["MergeableHeap<", ".push(", ".top()", ".pop()", ".modify(", ".erase(", ".join("],
  ],
  [
    "rope",
    ["#include <ext/rope>", "using Rope = __gnu_cxx::rope<T>"],
    ["Rope<", ".insert(", ".erase(", ".substr(", ".at("],
  ],
  [
    "gnu-bitset",
    [
      "vector<int> setBits(const bitset<N> &",
      "vector<int> setBits(const tr2::dynamic_bitset<> &",
      "_Find_first()",
      "_Find_next(",
    ],
    ["bitset<", "tr2::dynamic_bitset<>", "setBits("],
  ],
] as const;

// id, topic, where to look, literal parts
const T176_TEXT = [
  ["ordered-set", "repeated values", "text", ["{valor, id}", "less_equal"]],
  ["ordered-set", "order out of range", "text", ["find_by_order", "end()"]],
  ["ordered-set", "the compiler", "text", ["GNU"]],
  ["hash-map", "attacks on unordered_map", "text", ["unordered_map", "ataque"]],
  ["hash-map", "rehash", "text", ["rehash", "referências"]],
  ["hash-map", "the iteration order", "text", ["ordem de percurso"]],
  ["hash-map", "the vector alternative", "whenNot", ["vetor"]],
  ["mergeable-heap", "no small to large", "text", ["menor para o maior"]],
  ["mergeable-heap", "handles after join", "text", ["handle", "`join`"]],
  ["mergeable-heap", "the simpler alternative", "whenNot", ["`priority_queue`", "`modify`"]],
  ["rope", "counts instead of ends", "text", ["quantidade", "fim"]],
  ["rope", "the treap alternative", "whenNot", ["`treap`", "agregado", "invers"]],
  ["rope", "the constant", "text", ["constante alta"]],
  ["gnu-bitset", "the end of the iteration", "text", ["_Find_next", "size()"]],
  ["gnu-bitset", "clear against reset", "text", ["clear()", "reset()"]],
  ["gnu-bitset", "the cost", "text", ["O(n / 64)"]],
] as const;

// id, contract signatures, calls the example makes
const T202 = [
  [
    "fast-input",
    [
      "struct FastInput",
      "FastInput(FILE *in = stdin)",
      "bool done()",
      "long long readInt()",
      "string readWord()",
      "fread(",
    ],
    ["FastInput ", ".done()", ".readInt()", ".readWord()"],
  ],
  [
    "bump-allocator",
    [
      "constexpr size_t BUMP_BYTES = 1 << 26",
      "void *bumpAlloc(size_t bytes, size_t align)",
      "struct BumpAllocator",
      "using value_type = T",
      "T *allocate(size_t n)",
      "void deallocate(T *, size_t)",
      "struct SmallPtr",
      "SmallPtr(T *p = nullptr)",
      "T &operator*() const",
      "T *operator->() const",
      "explicit operator bool() const",
    ],
    ["BumpAllocator<", "SmallPtr<"],
  ],
  [
    "simd-loops",
    [
      "#pragma GCC optimize",
      '#pragma GCC target("avx2")',
      "#include <immintrin.h>",
      "long long simdSum(const int *a, int n)",
      "int simdMax(const int *a, int n)",
    ],
    ["simdSum(", "simdMax("],
  ],
] as const;

// id, topic, where to look, literal parts
const T202_TEXT = [
  ["fast-input", "when cin is not enough", "text", ["sync_with_stdio(false)"]],
  ["fast-input", "no mixing with cin", "text", ["misturar", "`cin`"]],
  ["fast-input", "the terminal", "text", ["terminal", "fim da entrada"]],
  ["bump-allocator", "memory for time", "text", ["memória", "tempo"]],
  ["bump-allocator", "the fixed block", "text", ["bloco", "fixo"]],
  ["bump-allocator", "several test cases", "text", ["vários testes", "acumul"]],
  ["simd-loops", "auto vectorization", "text", ["-O3", "vetoriza"]],
  ["simd-loops", "a judge without AVX2", "text", ["AVX2", "erro de execução"]],
  ["simd-loops", "alignment and tail", "text", ["alinhamento", "resto"]],
] as const;

describe("library infra and structures", () => {
  it("infra holds the contest template, the file hash and the T202 entries", () => {
    const infra = group("infra");

    expect(infra.map((e) => [e.id, e.archetype, e.origin])).toEqual([
      ["contest-template", "infra", "templates/cp.cpp"],
      ["file-hash", "infra", "popis"],
      ...T202.map(([id]) => [id, "infra", "popis"]),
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

  it("structures hold the imported entries, the merge sort tree, Li Chao and the T164, T172, T173, T174, T175 and T176 structures", () => {
    const ids = ["dsu", "fenwick-tree", "segtree", "lazy-segtree", "sparse-table"];

    expect(group("structures").map((e) => [e.id, e.archetype, e.origin])).toEqual([
      ...ids.map((id) => [id, "structure", `dsa/${id}.cpp`]),
      ["merge-sort-tree", "structure", "popis"],
      ["li-chao", "structure", "dsa/li-chao.cpp"],
      ...T164.map(([id]) => [id, "structure", "popis"]),
      ["dsu-potential", "structure", "popis"],
      ["dsu-range", "structure", "popis"],
      ["interval-set", "structure", "popis"],
      ["interval-map", "structure", "popis"],
      ["monoid-deque", "structure", "popis"],
      ["max-add-segtree", "structure", "popis"],
      ["segtree-beats", "structure", "popis"],
      ["dynamic-segtree-beats", "structure", "popis"],
      ["rollback-segtree", "structure", "popis"],
      ["prefix-sum-2d", "structure", "popis"],
      ["suffix-max", "structure", "popis"],
      ["fenwick-2d-offline", "structure", "popis"],
      ["cartesian-tree", "structure", "popis"],
      ["xor-trie", "structure", "popis"],
      ...T175.map(([id]) => [id, "structure", "popis"]),
      ...T176.map(([id]) => [id, "structure", "popis"]),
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

  it.each(T164)("T164 AC-1 entry %s defines its template", (id, signatures, calls) => {
    const entry = libraryEntries.find((e) => e.id === id);

    expect(entry).toBeDefined();
    expect(signatures.filter((part) => !entry!.code.includes(part))).toEqual([]);
    expect(calls.filter((part) => !entry!.example.code.includes(part))).toEqual([]);
    expect(entry!.output.trim()).not.toBe("");
  });

  it.each(T164)("T164 AC-2 entry %s has a visual that fits 390 px", (id) => {
    const visuals = libraryEntries.find((e) => e.id === id)?.visuals ?? [];

    expect(visuals.length).toBeGreaterThan(0);
    for (const block of visuals) {
      if (block.kind === "diagram") {
        expect(layoutDiagram(block.diagram).width).toBeLessThanOrEqual(390);
      }
    }
  });

  it.each(T164)("T164 AC-2 entry %s points to its alternative", (id, _s, _c, alternative) => {
    const entry = libraryEntries.find((e) => e.id === id);

    expect(entry?.whenNot).toContain(alternative);
  });

  it.each(T172)("T172 AC-1 entry %s defines its template", (id, signatures, calls) => {
    const entry = libraryEntries.find((e) => e.id === id);

    expect(entry).toBeDefined();
    expect(signatures.filter((part) => !entry!.code.includes(part))).toEqual([]);
    expect(calls.filter((part) => !entry!.example.code.includes(part))).toEqual([]);
    expect(entry!.output.trim()).not.toBe("");
  });

  it.each(T172)("T172 AC-2 entry %s has a visual that fits 390 px", (id) => {
    const visuals = libraryEntries.find((e) => e.id === id)?.visuals ?? [];

    expect(visuals.length).toBeGreaterThan(0);
    for (const block of visuals) {
      if (block.kind === "diagram") {
        expect(layoutDiagram(block.diagram).width).toBeLessThanOrEqual(390);
      }
    }
  });

  it.each(T172_TEXT)("T172 AC-2 entry %s text covers %s", (id, _topic, where, parts) => {
    const entry = libraryEntries.find((e) => e.id === id);
    const text = [
      entry?.when,
      entry?.whenNot,
      entry?.io,
      entry?.complexity.time,
      entry?.complexity.memory,
      ...(entry?.pitfalls ?? []),
      ...(entry?.visuals ?? []).map((v) => ("caption" in v ? v.caption : "")),
    ].join("\n");
    const searched = where === "whenNot" ? (entry?.whenNot ?? "") : text;

    expect(parts.filter((part) => !searched.includes(part))).toEqual([]);
  });

  it.each(T173)("T173 AC-1 entry %s defines its template", (id, signatures, calls) => {
    const entry = libraryEntries.find((e) => e.id === id);

    expect(entry).toBeDefined();
    expect(signatures.filter((part) => !entry!.code.includes(part))).toEqual([]);
    expect(calls.filter((part) => !entry!.example.code.includes(part))).toEqual([]);
    expect(entry!.output.trim()).not.toBe("");
  });

  it.each(T173)("T173 AC-2 entry %s has a visual that fits 390 px", (id) => {
    const visuals = libraryEntries.find((e) => e.id === id)?.visuals ?? [];

    expect(visuals.length).toBeGreaterThan(0);
    for (const block of visuals) {
      if (block.kind === "diagram") {
        expect(layoutDiagram(block.diagram).width).toBeLessThanOrEqual(390);
      }
    }
  });

  it.each(T173_TEXT)("T173 AC-2 entry %s text covers %s", (id, _topic, where, parts) => {
    const entry = libraryEntries.find((e) => e.id === id);
    const text = [
      entry?.when,
      entry?.whenNot,
      entry?.io,
      entry?.complexity.time,
      entry?.complexity.memory,
      ...(entry?.pitfalls ?? []),
      ...(entry?.visuals ?? []).map((v) => ("caption" in v ? v.caption : "")),
    ].join("\n");
    const searched = where === "whenNot" ? (entry?.whenNot ?? "") : text;

    expect(parts.filter((part) => !searched.includes(part))).toEqual([]);
  });

  it.each(T174)("T174 AC-1 entry %s defines its template", (id, signatures, calls) => {
    const entry = libraryEntries.find((e) => e.id === id);

    expect(entry).toBeDefined();
    expect(signatures.filter((part) => !entry!.code.includes(part))).toEqual([]);
    expect(calls.filter((part) => !entry!.example.code.includes(part))).toEqual([]);
    expect(entry!.output.trim()).not.toBe("");
  });

  it.each(T174)("T174 AC-2 entry %s has a visual that fits 390 px", (id) => {
    const visuals = libraryEntries.find((e) => e.id === id)?.visuals ?? [];

    expect(visuals.length).toBeGreaterThan(0);
    for (const block of visuals) {
      if (block.kind === "diagram") {
        expect(layoutDiagram(block.diagram).width).toBeLessThanOrEqual(390);
      }
    }
  });

  it.each(T174_TEXT)("T174 AC-2 entry %s text covers %s", (id, _topic, where, parts) => {
    const entry = libraryEntries.find((e) => e.id === id);
    const text = [
      entry?.when,
      entry?.whenNot,
      entry?.io,
      entry?.complexity.time,
      entry?.complexity.memory,
      ...(entry?.pitfalls ?? []),
      ...(entry?.visuals ?? []).map((v) => ("caption" in v ? v.caption : "")),
    ].join("\n");
    const searched = where === "whenNot" ? (entry?.whenNot ?? "") : text;

    expect(parts.filter((part) => !searched.includes(part))).toEqual([]);
  });

  it.each(T175)("T175 AC-1 entry %s defines its template", (id, signatures, calls) => {
    const entry = libraryEntries.find((e) => e.id === id);

    expect(entry).toBeDefined();
    expect(signatures.filter((part) => !entry!.code.includes(part))).toEqual([]);
    expect(calls.filter((part) => !entry!.example.code.includes(part))).toEqual([]);
    expect(entry!.output.trim()).not.toBe("");
  });

  it.each(T175)("T175 AC-2 entry %s has a visual that fits 390 px", (id) => {
    const visuals = libraryEntries.find((e) => e.id === id)?.visuals ?? [];

    expect(visuals.length).toBeGreaterThan(0);
    for (const block of visuals) {
      if (block.kind === "diagram") {
        expect(layoutDiagram(block.diagram).width).toBeLessThanOrEqual(390);
      }
    }
  });

  it.each(T175_TEXT)("T175 AC-2 entry %s text covers %s", (id, _topic, where, parts) => {
    const entry = libraryEntries.find((e) => e.id === id);
    const text = [
      entry?.when,
      entry?.whenNot,
      entry?.io,
      entry?.complexity.time,
      entry?.complexity.memory,
      ...(entry?.pitfalls ?? []),
      ...(entry?.visuals ?? []).map((v) => ("caption" in v ? v.caption : "")),
    ].join("\n");
    const searched = where === "whenNot" ? (entry?.whenNot ?? "") : text;

    expect(parts.filter((part) => !searched.includes(part))).toEqual([]);
  });

  it.each(T176)("T176 AC-1 entry %s defines its template", (id, signatures, calls) => {
    const entry = libraryEntries.find((e) => e.id === id);

    expect(entry).toBeDefined();
    expect(signatures.filter((part) => !entry!.code.includes(part))).toEqual([]);
    expect(calls.filter((part) => !entry!.example.code.includes(part))).toEqual([]);
    expect(entry!.output.trim()).not.toBe("");
  });

  it.each(T176)("T176 AC-2 entry %s has a visual that fits 390 px", (id) => {
    const visuals = libraryEntries.find((e) => e.id === id)?.visuals ?? [];

    expect(visuals.length).toBeGreaterThan(0);
    for (const block of visuals) {
      if (block.kind === "diagram") {
        expect(layoutDiagram(block.diagram).width).toBeLessThanOrEqual(390);
      }
    }
  });

  it.each(T176_TEXT)("T176 AC-2 entry %s text covers %s", (id, _topic, where, parts) => {
    const entry = libraryEntries.find((e) => e.id === id);
    const text = [
      entry?.when,
      entry?.whenNot,
      entry?.io,
      entry?.complexity.time,
      entry?.complexity.memory,
      ...(entry?.pitfalls ?? []),
      ...(entry?.visuals ?? []).map((v) => ("caption" in v ? v.caption : "")),
    ].join("\n");
    const searched = where === "whenNot" ? (entry?.whenNot ?? "") : text;

    expect(parts.filter((part) => !searched.includes(part))).toEqual([]);
  });

  it.each(T202)("T202 AC-1 entry %s defines its template", (id, signatures, calls) => {
    const entry = libraryEntries.find((e) => e.id === id);

    expect(entry).toBeDefined();
    expect(signatures.filter((part) => !entry!.code.includes(part))).toEqual([]);
    expect(calls.filter((part) => !entry!.example.code.includes(part))).toEqual([]);
    expect(entry!.output.trim()).not.toBe("");
  });

  it.each(T202_TEXT)("T202 AC-2 entry %s text covers %s", (id, _topic, where, parts) => {
    const entry = libraryEntries.find((e) => e.id === id);
    const text = [
      entry?.when,
      entry?.whenNot,
      entry?.io,
      entry?.complexity.time,
      entry?.complexity.memory,
      ...(entry?.pitfalls ?? []),
      ...(entry?.visuals ?? []).map((v) => ("caption" in v ? v.caption : "")),
    ].join("\n");

    expect(where).toBe("text");
    expect(parts.filter((part) => !text.includes(part))).toEqual([]);
  });
});
