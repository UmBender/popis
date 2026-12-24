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

const ALL = [
  ...ENTRIES,
  ...EXTRA.map(([id, archetype]) => [id, "popis", archetype] as const),
  ...LINEAR.map(([id, archetype]) => [id, "popis", archetype] as const),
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
};

const math = () => libraryEntries.filter((e) => e.group === "math");

const textOf = (id: string) => {
  const entry = math().find((e) => e.id === id);
  return [entry?.when, entry?.whenNot, entry?.io, ...(entry?.pitfalls ?? [])].join("\n");
};

describe("library math", () => {
  it("math holds the nineteen entries in page order", () => {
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
