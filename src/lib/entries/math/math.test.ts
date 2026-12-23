import { describe, expect, it } from "vitest";
import { libraryEntries } from "../../entries";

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

const IDS = ENTRIES.map(([id]) => id);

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
};

const math = () => libraryEntries.filter((e) => e.group === "math");

describe("library math", () => {
  it("math holds the nine entries in page order", () => {
    expect(math().map((e) => [e.id, e.origin, e.archetype])).toEqual(ENTRIES);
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
