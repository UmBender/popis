import type { LibraryDraft } from "../../model";
import code from "./sieve.cpp?raw";
import example from "./sieve.example.cpp?raw";

export const sieve: LibraryDraft = {
  id: "sieve",
  group: "math",
  title: "Crivo linear",
  archetype: "algorithm",
  origin: "math/sieve.cpp",
  author: "Gustavo Bender",
  date: "2026-12-19",
  code,
  when: "Primos até cerca de `10^7` e fatoração rápida de muitos números pequenos.",
  whenNot: "Para poucos números grandes (até 64 bits), use o verbete de fatoração.",
  io: "Entrada: `n`: o crivo cobre `[0, n)`.\nSaída: `primes`, `spf`, `isPrime(x)` e `factor(x)` em ordem, com multiplicidade.\nBordas: `x` precisa ser menor que `n`, sem checagem; `factor(1)` é vazio.\nEfeitos: aloca `spf` na construção.",
  complexity: { time: "O(n) para construir, O(log x) por fatoração", memory: "O(n)" },
  example: { title: "Primos abaixo de 100", code: example },
  visuals: [
    {
      kind: "steps",
      title: "Sieve(12): quem marca cada composto",
      caption: "Cada composto i * p é marcado uma vez, pelo seu menor fator p, com p <= spf[i].",
      columns: ["i", "spf[i]", "marca"],
      rows: [
        { cells: ["2", "2", "4"] },
        { cells: ["3", "3", "6, 9"] },
        { cells: ["4", "2", "8"] },
        { cells: ["5", "5", "10"] },
        { cells: ["6", "2", "nada: 2 * 6 = 12 sai do limite"] },
      ],
    },
  ],
  pitfalls: [
    "acesso fora do vetor → `x >= n` passado a `isPrime` ou `factor` → construa com o maior valor mais um",
    "memória estourada → `n` da ordem de `10^8` → use um crivo de bits ou teste cada número",
  ],
  verify: "https://judge.yosupo.jp/problem/enumerate_primes",
  stress: "math/sieve.cpp",
};
