import type { LibraryDraft } from "../../model";
import code from "./factorization.cpp?raw";
import example from "./factorization.example.cpp?raw";

export const factorization: LibraryDraft = {
  id: "factorization",
  group: "math",
  title: "Fatoração (Miller-Rabin e Pollard rho)",
  archetype: "algorithm",
  origin: "math/factor.cpp",
  author: "Gustavo Bender",
  date: "2026-12-19",
  code,
  when: "Fatorar ou testar a primalidade de números de até 64 bits.",
  whenNot: "Muitos números até cerca de `10^7`: o crivo linear é mais rápido.",
  io: "Entrada: `n` sem sinal; `isPrime` aceita qualquer `n`, `factor` pede `n >= 1`.\nSaída: fatores primos em ordem, com multiplicidade.\nBordas: `factor(1)` é vazio; `n = 0` não é permitido.\nEfeitos: nenhum.",
  complexity: { time: "cerca de O(n^(1/4)) multiplicações (esperado)", memory: "O(log n)" },
  example: { title: "Fatorando", code: example },
  visuals: [
    {
      kind: "steps",
      title: "Pollard rho em n = 8051, com f(v) = v² + 1",
      caption:
        "x anda um passo e y dois; o gcd de |x - y| com n revela 97. O template acumula o produto das diferenças e tira o gcd a cada 64 passos.",
      columns: ["passo", "x", "y", "gcd(|x - y|, n)"],
      rows: [
        { cells: ["1", "1", "2", "1"] },
        { cells: ["2", "2", "26", "1"] },
        { cells: ["3", "5", "7474", "97"] },
      ],
    },
  ],
  pitfalls: [
    "laço sem fim ou resposta errada → `factor(0)` → trate `n = 0` antes",
    "resultado errado perto de `2^64` → produto feito sem `__int128` → use sempre `mulMod64`",
  ],
  verify: "https://judge.yosupo.jp/problem/factorize",
  stress: "math/factorization.cpp",
};
