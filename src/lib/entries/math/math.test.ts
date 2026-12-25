import { describe, expect, it } from "vitest";
import { libraryEntries } from "../../entries";
import { layoutDiagram } from "../../../ref/visualLayout";

const stress = import.meta.glob<string>("../../stress/math/*.cpp", {
  query: "?raw",
  import: "default",
  eager: true,
});

const ENTRIES = [
  ["modint", "math/modint.cpp", "math"],
  ["pow-mod", "math/powm.cpp", "math"],
  ["mod-inverse", "math/egcd.cpp", "math"],
  ["sieve", "math/sieve.cpp", "algorithm"],
  ["factorization", "math/factor.cpp", "algorithm"],
  ["crt", "math/crt.cpp", "math"],
  ["binomials", "math/modint.comb.cpp", "math"],
  ["matrix", "math/matrix.cpp", "math"],
  ["ntt", "dsa/ntt.cpp", "algorithm"],
] as const;

/** The entries of T166 and the declarations their contracts fix. */
const EXTRA = [
  ["xor-basis", "math", ["bool insert(", "bool contains(", "maxXor(", "int rank() const", "kth("]],
  [
    "gaussian-elimination",
    "algorithm",
    ["int rank", "bool ok", "vector<T> x", "vector<vector<T>> basis"],
  ],
  ["discrete-log", "algorithm", ["long long discreteLog(long long a, long long b, long long m)"]],
  [
    "fft",
    "algorithm",
    [
      "void fft(vector<complex<double>> &a, bool invert)",
      "vector<double> fftConv(const vector<double> &a, const vector<double> &b)",
    ],
  ],
  [
    "xor-convolution",
    "algorithm",
    ["vector<long long> xorConv(vector<long long> a, vector<long long> b)"],
  ],
] as const;

/** The entries of T183, their signatures and the calls of their examples. */
const LINEAR = [
  [
    "determinant",
    "math",
    [
      "T determinant(vector<vector<T>> a)",
      "long long determinantMod(vector<vector<long long>> a, long long m)",
    ],
    ["determinant<", "determinantMod("],
  ],
  [
    "solve-linear-binary",
    "math",
    [
      "int rank",
      "bool ok",
      "bitset<M> x",
      "vector<bitset<M>> basis",
      "solveLinearBinary(vector<bitset<M>> a, vector<int> b, int m)",
    ],
    ["solveLinearBinary"],
  ],
  [
    "matrix-inverse",
    "math",
    ["optional<vector<vector<T>>> matrixInverse(vector<vector<T>> a)"],
    ["matrixInverse"],
  ],
  [
    "tridiagonal",
    "math",
    [
      "vector<T> tridiagonal(vector<T> diag, const vector<T> &sup, const vector<T> &sub, vector<T> b)",
    ],
    ["tridiagonal"],
  ],
  [
    "semiring-matrix",
    "math",
    [
      "template <class T, T (*add)(T, T), T (*mul)(T, T), T zero, T one>",
      "struct SemiringMatrix",
      "identity(int k)",
      "pow(long long e)",
    ],
    ["SemiringMatrix<", ".pow("],
  ],
] as const;

const LINEAR_TEXT = [
  ["determinant", /troca[\s\S]{0,60}sinal/i],
  ["determinant", /composto[\s\S]{0,80}invers/i],
  ["determinant", /0 × 0[\s\S]{0,30}1/],
  ["determinant", /gaussian-elimination/],
  ["solve-linear-binary", /XOR/],
  ["solve-linear-binary", /interruptor/i],
  ["solve-linear-binary", /2\^\(m [−-] posto\)/],
  ["solve-linear-binary", /gaussian-elimination/],
  ["matrix-inverse", /pivô parcial/i],
  ["matrix-inverse", /mal condicionada/i],
  ["matrix-inverse", /gaussian-elimination/],
  ["tridiagonal", /n [−-] 1/],
  ["tridiagonal", /diagonal dominante/i],
  ["tridiagonal", /passeio aleatório/i],
  ["semiring-matrix", /exatamente `?k`? arestas/i],
  ["semiring-matrix", /infinito/i],
  ["semiring-matrix", /estour/i],
  ["semiring-matrix", /`matrix`/],
] as const;

/** The entries of T184, their signatures and the calls of their examples. */
const NUMBERS = [
  [
    "euler-phi",
    "math",
    [
      "long long eulerPhi(long long n)",
      "vector<int> phiTable(int n)",
      "vector<int> mobiusTable(int n)",
    ],
    ["eulerPhi(", "phiTable(", "mobiusTable("],
  ],
  [
    "floor-sum",
    "math",
    [
      "long long floorSum(long long n, long long m, long long a, long long b)",
      "long long modSum(long long n, long long m, long long a, long long b)",
    ],
    ["floorSum(", "modSum("],
  ],
  [
    "min-mod-linear",
    "math",
    ["pair<long long, long long> minModLinear(long long n, long long m, long long a, long long b)"],
    ["minModLinear("],
  ],
  ["mod-sqrt", "math", ["long long modSqrt(long long a, long long p)"], ["modSqrt("]],
  [
    "totient-mobius-sums",
    "math",
    [
      "struct TotientMobiusSums",
      "TotientMobiusSums(int b)",
      "__int128 phi(long long n)",
      "long long mobius(long long n)",
    ],
    ["TotientMobiusSums", ".phi(", ".mobius("],
  ],
] as const;

const NUMBERS_TEXT = [
  ["euler-phi", /teorema de Euler/i],
  ["euler-phi", /expoente/i],
  ["euler-phi", /não[^.]{0,30}coprim/i],
  ["euler-phi", /φ\(1\) = 1/],
  ["euler-phi", /fator[\s\S]{0,20}quadrado/i],
  ["floor-sum", /pontos inteiros[\s\S]{0,60}reta/i],
  ["floor-sum", /estour/i],
  ["floor-sum", /O\(log m\)/],
  ["min-mod-linear", /primeiro `?i`?[\s\S]{0,80}faixa/i],
  ["min-mod-linear", /não é monótono/i],
  ["min-mod-linear", /busca binária/i],
  ["min-mod-linear", /m = 1\b/],
  ["mod-sqrt", /critério de Euler/i],
  ["mod-sqrt", /p [−-] x/],
  ["mod-sqrt", /p = 2\b/],
  ["mod-sqrt", /a = 0\b/],
  ["mod-sqrt", /composto[\s\S]{0,80}fator/i],
  ["totient-mobius-sums", /quocientes/i],
  ["totient-mobius-sums", /limite do crivo/i],
  ["totient-mobius-sums", /coprimos[\s\S]{0,40}até `?n`?/i],
  ["totient-mobius-sums", /5e9/],
  ["totient-mobius-sums", /__int128/],
] as const;

/** The entries of T185, their signatures and the calls of their examples. */
const SEARCHES = [
  [
    "continued-fractions",
    "math",
    ["pair<long long, long long> bestApproximation(long double x, long long n)"],
    ["bestApproximation("],
  ],
  [
    "fraction-binary-search",
    "math",
    ["pair<long long, long long> fractionBinarySearch(F pred, long long n)"],
    ["fractionBinarySearch("],
  ],
  [
    "fast-mod",
    "math",
    [
      "struct FastMod",
      "FastMod(unsigned long long m)",
      "unsigned long long reduce(unsigned long long a) const",
    ],
    ["FastMod", ".reduce("],
  ],
  [
    "segmented-sieve",
    "math",
    [
      "vector<long long> segmentedSieve(long long lo, long long hi)",
      "vector<int> primesUpTo(int n)",
    ],
    ["segmentedSieve(", "primesUpTo("],
  ],
  [
    "permutation-index",
    "math",
    [
      "long long permutationIndex(const vector<int>& p)",
      "vector<int> permutationAt(int n, long long k)",
    ],
    ["permutationIndex(", "permutationAt("],
  ],
] as const;

const SEARCHES_TEXT = [
  ["continued-fractions", /\bconvergentes/i],
  ["continued-fractions", /semiconvergentes/i],
  ["continued-fractions", /long double/],
  ["continued-fractions", /`fraction-binary-search`/],
  ["fraction-binary-search", /Stern-Brocot/],
  ["fraction-binary-search", /saltos[\s\S]{0,20}exponencia/i],
  ["fraction-binary-search", /sem `?double`?/i],
  ["fraction-binary-search", /`binary-search`/],
  ["fast-mod", /constante[\s\S]{0,80}compilador/i],
  ["fast-mod", /muitas reduções/i],
  ["fast-mod", /\[0, m\)/],
  ["segmented-sieve", /O\(√hi \+ /],
  ["segmented-sieve", /0 e (em )?1\b/],
  ["segmented-sieve", /`sieve`/],
  ["permutation-index", /base fatorial/i],
  ["permutation-index", /BFS/],
  ["permutation-index", /módulo[\s\S]{0,20}primo/i],
  ["permutation-index", /`fenwick-tree`/],
] as const;

/** The entries of T186, their signatures and the calls of their examples. */
const RECURRENCES = [
  [
    "lagrange-interpolation",
    "math",
    [
      "Mint interpolateAt(const vector<Mint>& xs, const vector<Mint>& ys, Mint x)",
      "Mint interpolateAt(const vector<Mint>& ys, Mint x)",
    ],
    ["interpolateAt("],
  ],
  [
    "lagrange-polynomial",
    "math",
    ["vector<Mint> interpolate(const vector<Mint>& xs, const vector<Mint>& ys)"],
    ["interpolate("],
  ],
  [
    "berlekamp-massey",
    "math",
    ["vector<Mint> berlekampMassey(const vector<Mint>& s)"],
    ["berlekampMassey("],
  ],
  [
    "linear-recurrence",
    "math",
    ["Mint linearRecurrence(const vector<Mint>& s, const vector<Mint>& c, long long k)"],
    ["linearRecurrence("],
  ],
] as const;

const RECURRENCES_TEXT = [
  ["lagrange-interpolation", /grau[\s\S]{0,30}menor[\s\S]{0,40}pontos/i],
  ["lagrange-interpolation", /somas? de potências/i],
  ["lagrange-interpolation", /abscissas?[\s\S]{0,30}(repetid|distint)/i],
  ["lagrange-interpolation", /`x`[\s\S]{0,20}igual[\s\S]{0,30}abscissa/i],
  ["lagrange-polynomial", /coeficientes/i],
  ["lagrange-polynomial", /`double`[\s\S]{0,80}precisão/i],
  ["lagrange-polynomial", /`lagrange-interpolation`/],
  ["berlekamp-massey", /\b2k`? termos/],
  ["berlekamp-massey", /zero[\s\S]{0,60}vazi/i],
  ["berlekamp-massey", /termos a mais/i],
  ["linear-recurrence", /`berlekamp-massey`/],
  ["linear-recurrence", /\bk`? (<|menor que) `?n\b/],
  ["linear-recurrence", /`bostan-mori`/],
] as const;

/** The entries of T187, their signatures and the calls of their examples. */
const SERIES = [
  [
    "polynomial",
    "math",
    [
      "struct Polynomial {",
      "T eval(T x) const",
      "Polynomial operator+(const Polynomial& o) const",
      "Polynomial operator*(const Polynomial& o) const",
      "Polynomial derivative() const",
      "Polynomial integral() const",
      "pair<Polynomial, T> divRoot(T r) const",
      "pair<Polynomial, Polynomial> divmod(const Polynomial& q) const",
    ],
    [".eval(", ".derivative()", ".integral()", ".divRoot(", ".divmod("],
  ],
  [
    "polynomial-roots",
    "math",
    ["vector<double> realRoots(const vector<double>& p, double lo, double hi)"],
    ["realRoots("],
  ],
  [
    "power-series",
    "math",
    [
      "vector<long long> seriesInv(const vector<long long>& a, int n)",
      "vector<long long> seriesLog(const vector<long long>& a, int n)",
      "vector<long long> seriesExp(const vector<long long>& a, int n)",
      "vector<long long> seriesPow(const vector<long long>& a, long long k, int n)",
    ],
    ["seriesInv(", "seriesLog(", "seriesExp(", "seriesPow("],
  ],
  [
    "bostan-mori",
    "math",
    ["long long bostanMori(vector<long long> p, vector<long long> q, long long k)"],
    ["bostanMori("],
  ],
] as const;

const SERIES_TEXT = [
  ["polynomial", /grau[\s\S]{0,20}pequeno/i],
  ["polynomial", /zeros? à esquerda/i],
  ["polynomial", /grau[\s\S]{0,20}grande/i],
  ["polynomial", /`ntt`/],
  ["polynomial", /`fft`/],
  ["polynomial-roots", /raiz dupla/i],
  ["polynomial-roots", /sinal/i],
  ["polynomial-roots", /grau[\s\S]{0,30}\b20\b/i],
  ["polynomial-roots", /polinômio nulo/i],
  ["power-series", /termo constante/i],
  ["power-series", /Newton/],
  ["power-series", /conjuntos rotulados/i],
  ["power-series", /partições/i],
  ["power-series", /zeros? na frente/i],
  ["power-series", /\bk`? = `?0\b/],
  ["bostan-mori", /recorrência/i],
  ["bostan-mori", /fração/i],
  ["bostan-mori", /Q\(0\)`? ?(≠|!=|diferente de) ?`?0/],
  ["bostan-mori", /`linear-recurrence`/],
] as const;

/** The entries of T188, their signatures and the calls of their examples. */
const TRANSFORMS = [
  [
    "subset-zeta",
    "math",
    [
      "void subsetSum(vector<long long>& a, bool inverse = false)",
      "void supersetSum(vector<long long>& a, bool inverse = false)",
      "vector<long long> orConv(vector<long long> a, vector<long long> b)",
      "vector<long long> andConv(vector<long long> a, vector<long long> b)",
    ],
    ["subsetSum(", "supersetSum(", "orConv(", "andConv("],
  ],
  [
    "divisor-zeta",
    "math",
    [
      "void divisorSum(vector<long long>& a, bool inverse = false)",
      "void multipleSum(vector<long long>& a, bool inverse = false)",
      "vector<long long> gcdConv(vector<long long> a, vector<long long> b)",
      "vector<long long> lcmConv(vector<long long> a, vector<long long> b)",
    ],
    ["divisorSum(", "multipleSum(", "gcdConv(", "lcmConv("],
  ],
  [
    "subset-convolution",
    "math",
    ["vector<T> subsetConvolution(const vector<T>& a, const vector<T>& b)"],
    ["subsetConvolution("],
  ],
] as const;

const TRANSFORMS_TEXT = [
  ["subset-zeta", /\bSOS\b/],
  ["subset-zeta", /zeta/i],
  ["subset-zeta", /Möbius/],
  ["subset-zeta", /potência de 2/i],
  ["subset-zeta", /`xor-convolution`/],
  ["divisor-zeta", /índice 0[\s\S]{0,30}ignorad/i],
  ["divisor-zeta", /pares[\s\S]{0,30}mdc/i],
  ["divisor-zeta", /passa de `?n`?[\s\S]{0,30}(perde|descartad)/i],
  ["subset-convolution", /popcount/],
  ["subset-convolution", /B · 2\^B/],
  ["subset-convolution", /cruzar/i],
  ["subset-convolution", /`subset-zeta`/],
] as const;

/** The entries of T189, their signatures and the calls of their examples. */
const OPTIMIZATION = [
  [
    "simplex",
    "math",
    [
      "struct Simplex {",
      "Simplex(const vector<vector<double>>& a, const vector<double>& b, const vector<double>& c)",
      "double solve(vector<double>& x)",
    ],
    ["Simplex", ".solve("],
  ],
  [
    "golden-section-search",
    "math",
    ["double goldenSectionSearch(double lo, double hi, F f)"],
    ["goldenSectionSearch("],
  ],
  [
    "hill-climbing",
    "math",
    ["array<double, D> hillClimb(F f, array<double, D> start, double step, double eps)"],
    ["hillClimb("],
  ],
  [
    "simpson-integration",
    "math",
    [
      "double integrate(F f, double a, double b, int n)",
      "double integrateAdaptive(F f, double a, double b, double eps, int depth = 40)",
    ],
    ["integrate(", "integrateAdaptive("],
  ],
] as const;

const OPTIMIZATION_TEXT = [
  ["simplex", /minimiz/i],
  ["simplex", /igualdade/i],
  ["simplex", /negativo[\s\S]{0,80}fase 1/i],
  ["simplex", /cicl[\s\S]{0,80}degenerad|degenerad[\s\S]{0,80}cicl/i],
  ["simplex", /não[^.]{0,40}inteir/i],
  ["golden-section-search", /platô/i],
  ["golden-section-search", /√(eps|ε)/],
  ["golden-section-search", /`ternary-search`/],
  ["hill-climbing", /convex/i],
  ["hill-climbing", /vários pontos/i],
  ["hill-climbing", /mediana geométrica/i],
  ["simpson-integration", /grau[\s\S]{0,10}\b3\b/i],
  ["simpson-integration", /picos? estreitos?/i],
  ["simpson-integration", /descontinuidade/i],
  ["simpson-integration", /a > b[\s\S]{0,40}sinal/i],
] as const;

const ALL = [
  ...ENTRIES,
  ...EXTRA.map(([id, archetype]) => [id, "popis", archetype] as const),
  ...LINEAR.map(([id, archetype]) => [id, "popis", archetype] as const),
  ...NUMBERS.map(([id, archetype]) => [id, "popis", archetype] as const),
  ...SEARCHES.map(([id, archetype]) => [id, "popis", archetype] as const),
  ...RECURRENCES.map(([id, archetype]) => [id, "popis", archetype] as const),
  ...SERIES.map(([id, archetype]) => [id, "popis", archetype] as const),
  ...TRANSFORMS.map(([id, archetype]) => [id, "popis", archetype] as const),
  ...OPTIMIZATION.map(([id, archetype]) => [id, "popis", archetype] as const),
];

const IDS = ALL.map(([id]) => id);

/** What each template must define, the required code before the code using it. */
const DEFINITIONS: Record<(typeof IDS)[number], readonly string[]> = {
  modint: ["struct ModInt {"],
  "pow-mod": ["long long powMod("],
  "mod-inverse": ["long long egcd(", "long long invMod("],
  sieve: ["struct Sieve {"],
  factorization: ["bool isPrime(", "pollardRho(unsigned long long n) {", "> factor("],
  crt: ["long long egcd(", "crt(long long r1"],
  binomials: ["struct ModInt {", "struct Comb {"],
  matrix: ["struct Matrix {", "static Matrix identity(", "Matrix pow("],
  ntt: ["void ntt(", "> nttConv(", "> convMod("],
  "xor-basis": ["struct XorBasis {"],
  "gaussian-elimination": ["struct LinearSolution {", "> solveLinear("],
  "discrete-log": ["long long discreteLog("],
  fft: ["void fft(", "> fftConv("],
  "xor-convolution": ["> xorConv("],
  determinant: ["T determinant(", "long long determinantMod("],
  "solve-linear-binary": ["struct BinarySolution {", "> solveLinearBinary("],
  "matrix-inverse": ["> matrixInverse("],
  tridiagonal: ["> tridiagonal("],
  "semiring-matrix": ["struct SemiringMatrix {"],
  "euler-phi": ["long long eulerPhi(", "> phiTable(", "> mobiusTable("],
  "floor-sum": ["long long floorSum(", "long long modSum("],
  "min-mod-linear": ["> minModLinear("],
  "mod-sqrt": ["long long modSqrt("],
  "totient-mobius-sums": ["> phiTable(", "> mobiusTable(", "struct TotientMobiusSums {"],
  "continued-fractions": ["> bestApproximation("],
  "fraction-binary-search": ["> fractionBinarySearch("],
  "fast-mod": ["struct FastMod {"],
  "segmented-sieve": ["> primesUpTo(", "> segmentedSieve("],
  "permutation-index": ["long long permutationIndex(", "> permutationAt("],
  "lagrange-interpolation": ["struct ModInt {", "Mint interpolateAt("],
  "lagrange-polynomial": ["struct ModInt {", "vector<Mint> interpolate("],
  "berlekamp-massey": ["struct ModInt {", "vector<Mint> berlekampMassey("],
  "linear-recurrence": ["struct ModInt {", "Mint linearRecurrence("],
  polynomial: ["struct Polynomial {"],
  "polynomial-roots": ["> realRoots("],
  "power-series": ["> nttConv(", "> seriesInv("],
  "bostan-mori": ["> nttConv(", "long long bostanMori("],
  "subset-zeta": ["void subsetSum(", "void supersetSum(", "> orConv(", "> andConv("],
  "divisor-zeta": ["void divisorSum(", "void multipleSum(", "> gcdConv(", "> lcmConv("],
  "subset-convolution": ["> subsetConvolution("],
  simplex: ["struct Simplex {"],
  "golden-section-search": ["double goldenSectionSearch("],
  "hill-climbing": ["> hillClimb("],
  "simpson-integration": ["double integrate(", "double integrateAdaptive("],
};

const math = () => libraryEntries.filter((e) => e.group === "math");

const textOf = (id: string) => {
  const entry = math().find((e) => e.id === id);
  return [entry?.when, entry?.whenNot, entry?.io, ...(entry?.pitfalls ?? [])].join("\n");
};

describe("library math", () => {
  it("math holds the forty-four entries in page order", () => {
    expect(math().map((e) => [e.id, e.origin, e.archetype])).toEqual(ALL);
  });

  it.each(EXTRA)("T166 AC-1 entry %s defines its template", (id, archetype, declarations) => {
    const entry = math().find((e) => e.id === id);

    expect(entry).toMatchObject({ origin: "popis", archetype, stress: `math/${id}.cpp` });
    for (const declaration of declarations) {
      expect(entry!.code).toContain(declaration);
    }
  });

  it.each(EXTRA)("T166 AC-2 entry %s has a visual that fits 390 px", (id) => {
    const visuals = math().find((e) => e.id === id)?.visuals ?? [];

    expect(visuals.length).toBeGreaterThan(0);
    for (const block of visuals) {
      if (block.kind === "diagram") {
        expect(layoutDiagram(block.diagram).width).toBeLessThanOrEqual(390);
      }
    }
  });

  it.each(LINEAR)(
    "T183 AC-1 entry %s defines its template",
    (id, archetype, declarations, calls) => {
      const entry = math().find((e) => e.id === id);

      expect(entry).toMatchObject({ origin: "popis", archetype, stress: `math/${id}.cpp` });
      for (const declaration of declarations) {
        expect(entry!.code).toContain(declaration);
      }
      for (const call of calls) {
        expect(entry!.example.code).toContain(call);
      }
      expect(entry!.code.match(/SPDX-License-Identifier/g)).toHaveLength(1);
    },
  );

  it.each(LINEAR)("T183 AC-2 entry %s has a visual that fits 390 px", (id) => {
    const visuals = math().find((e) => e.id === id)?.visuals ?? [];

    expect(visuals.length).toBeGreaterThan(0);
    for (const block of visuals) {
      if (block.kind === "diagram") {
        expect(layoutDiagram(block.diagram).width).toBeLessThanOrEqual(390);
      }
    }
  });

  it.each(LINEAR_TEXT)("T183 AC-2 entry %s text covers %s", (id, topic) => {
    expect(textOf(id)).toMatch(topic);
  });

  it.each(NUMBERS)(
    "T184 AC-1 entry %s defines its template",
    (id, archetype, declarations, calls) => {
      const entry = math().find((e) => e.id === id);

      expect(entry).toMatchObject({ origin: "popis", archetype, stress: `math/${id}.cpp` });
      for (const declaration of declarations) {
        expect(entry!.code).toContain(declaration);
      }
      for (const call of calls) {
        expect(entry!.example.code).toContain(call);
      }
      expect(entry!.code.match(/SPDX-License-Identifier/g)).toHaveLength(1);
    },
  );

  it.each(NUMBERS)("T184 AC-2 entry %s has a visual that fits 390 px", (id) => {
    const visuals = math().find((e) => e.id === id)?.visuals ?? [];

    expect(visuals.length).toBeGreaterThan(0);
    for (const block of visuals) {
      if (block.kind === "diagram") {
        expect(layoutDiagram(block.diagram).width).toBeLessThanOrEqual(390);
      }
    }
  });

  it.each(NUMBERS_TEXT)("T184 AC-2 entry %s text covers %s", (id, topic) => {
    expect(textOf(id)).toMatch(topic);
  });

  it.each(SEARCHES)(
    "T185 AC-1 entry %s defines its template",
    (id, archetype, declarations, calls) => {
      const entry = math().find((e) => e.id === id);

      expect(entry).toMatchObject({ origin: "popis", archetype, stress: `math/${id}.cpp` });
      for (const declaration of declarations) {
        expect(entry!.code).toContain(declaration);
      }
      for (const call of calls) {
        expect(entry!.example.code).toContain(call);
      }
      expect(entry!.code.match(/SPDX-License-Identifier/g)).toHaveLength(1);
    },
  );

  it.each(SEARCHES)("T185 AC-2 entry %s has a visual that fits 390 px", (id) => {
    const visuals = math().find((e) => e.id === id)?.visuals ?? [];

    expect(visuals.length).toBeGreaterThan(0);
    for (const block of visuals) {
      if (block.kind === "diagram") {
        expect(layoutDiagram(block.diagram).width).toBeLessThanOrEqual(390);
      }
    }
  });

  it.each(SEARCHES_TEXT)("T185 AC-2 entry %s text covers %s", (id, topic) => {
    expect(textOf(id)).toMatch(topic);
  });

  it.each(RECURRENCES)(
    "T186 AC-1 entry %s defines its template",
    (id, archetype, declarations, calls) => {
      const entry = math().find((e) => e.id === id);

      expect(entry).toMatchObject({ origin: "popis", archetype, stress: `math/${id}.cpp` });
      for (const declaration of declarations) {
        expect(entry!.code).toContain(declaration);
      }
      for (const call of calls) {
        expect(entry!.example.code).toContain(call);
      }
      expect(entry!.code.match(/SPDX-License-Identifier/g)).toHaveLength(1);
    },
  );

  it.each(RECURRENCES)("T186 AC-2 entry %s has a visual that fits 390 px", (id) => {
    const visuals = math().find((e) => e.id === id)?.visuals ?? [];

    expect(visuals.length).toBeGreaterThan(0);
    for (const block of visuals) {
      if (block.kind === "diagram") {
        expect(layoutDiagram(block.diagram).width).toBeLessThanOrEqual(390);
      }
    }
  });

  it.each(RECURRENCES_TEXT)("T186 AC-2 entry %s text covers %s", (id, topic) => {
    expect(textOf(id)).toMatch(topic);
  });

  it.each(SERIES)(
    "T187 AC-1 entry %s defines its template",
    (id, archetype, declarations, calls) => {
      const entry = math().find((e) => e.id === id);

      expect(entry).toMatchObject({ origin: "popis", archetype, stress: `math/${id}.cpp` });
      for (const declaration of declarations) {
        expect(entry!.code).toContain(declaration);
      }
      for (const call of calls) {
        expect(entry!.example.code).toContain(call);
      }
      expect(entry!.code.match(/SPDX-License-Identifier/g)).toHaveLength(1);
    },
  );

  it.each(SERIES)("T187 AC-2 entry %s has a visual that fits 390 px", (id) => {
    const visuals = math().find((e) => e.id === id)?.visuals ?? [];

    expect(visuals.length).toBeGreaterThan(0);
    for (const block of visuals) {
      if (block.kind === "diagram") {
        expect(layoutDiagram(block.diagram).width).toBeLessThanOrEqual(390);
      }
    }
  });

  it.each(SERIES_TEXT)("T187 AC-2 entry %s text covers %s", (id, topic) => {
    expect(textOf(id)).toMatch(topic);
  });

  it.each(TRANSFORMS)(
    "T188 AC-1 entry %s defines its template",
    (id, archetype, declarations, calls) => {
      const entry = math().find((e) => e.id === id);

      expect(entry).toMatchObject({ origin: "popis", archetype, stress: `math/${id}.cpp` });
      for (const declaration of declarations) {
        expect(entry!.code).toContain(declaration);
      }
      for (const call of calls) {
        expect(entry!.example.code).toContain(call);
      }
      expect(entry!.code.match(/SPDX-License-Identifier/g)).toHaveLength(1);
    },
  );

  it.each(TRANSFORMS)("T188 AC-2 entry %s has a visual that fits 390 px", (id) => {
    const visuals = math().find((e) => e.id === id)?.visuals ?? [];

    expect(visuals.length).toBeGreaterThan(0);
    for (const block of visuals) {
      if (block.kind === "diagram") {
        expect(layoutDiagram(block.diagram).width).toBeLessThanOrEqual(390);
      }
    }
  });

  it.each(TRANSFORMS_TEXT)("T188 AC-2 entry %s text covers %s", (id, topic) => {
    expect(textOf(id)).toMatch(topic);
  });

  it.each(OPTIMIZATION)(
    "T189 AC-1 entry %s defines its template",
    (id, archetype, declarations, calls) => {
      const entry = math().find((e) => e.id === id);

      expect(entry).toMatchObject({ origin: "popis", archetype, stress: `math/${id}.cpp` });
      for (const declaration of declarations) {
        expect(entry!.code).toContain(declaration);
      }
      for (const call of calls) {
        expect(entry!.example.code).toContain(call);
      }
      expect(entry!.code.match(/SPDX-License-Identifier/g)).toHaveLength(1);
    },
  );

  it.each(OPTIMIZATION)("T189 AC-2 entry %s has a visual that fits 390 px", (id) => {
    const visuals = math().find((e) => e.id === id)?.visuals ?? [];

    expect(visuals.length).toBeGreaterThan(0);
    for (const block of visuals) {
      if (block.kind === "diagram") {
        expect(layoutDiagram(block.diagram).width).toBeLessThanOrEqual(390);
      }
    }
  });

  it.each(OPTIMIZATION_TEXT)("T189 AC-2 entry %s text covers %s", (id, topic) => {
    expect(textOf(id)).toMatch(topic);
  });

  it("math templates bring the code they require", () => {
    const incomplete = IDS.filter((id) => {
      const code = math().find((e) => e.id === id)?.code ?? "";
      const at = DEFINITIONS[id].map((definition) => code.indexOf(definition));
      return at.some((position, i) => position < 0 || position < (at[i - 1] ?? 0));
    });

    expect(incomplete).toEqual([]);
  });

  it("modular inverse entry points to ModInt inv", () => {
    const entry = math().find((e) => e.id === "mod-inverse");

    expect([entry?.when, entry?.whenNot, entry?.io].join("\n")).toContain("ModInt");
  });

  it("matrix entry points to ModInt", () => {
    const entry = math().find((e) => e.id === "matrix");

    expect([entry?.when, entry?.whenNot, entry?.io].join("\n")).toContain("ModInt");
    expect(entry?.code).not.toContain("struct ModInt");
  });

  it("every math entry names its own stress test", () => {
    const named = math().map((e) => [
      e.stress,
      stress[`../../stress/${e.stress}`]?.includes(`#include "math/${e.id}.cpp"`),
    ]);

    expect(named).toEqual(IDS.map((id) => [`math/${id}.cpp`, true]));
  });

  it("every math entry records the output of its example", () => {
    const recorded = math().filter((e) => e.output.trim() !== "");

    expect(recorded.map((e) => e.id)).toEqual(IDS);
  });
});
