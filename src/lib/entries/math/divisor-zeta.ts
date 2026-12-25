import type { LibraryDraft } from "../../model";
import code from "./divisor-zeta.cpp?raw";
import example from "./divisor-zeta.example.cpp?raw";

export const divisorZeta: LibraryDraft = {
  id: "divisor-zeta",
  group: "math",
  title: "Soma sobre divisores",
  archetype: "math",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-25",
  code,
  when: "Somar sobre divisores ou múltiplos de cada número até `n`, desfazer a soma (Möbius) ou contar pares com um mdc dado ou um mmc dado.",
  whenNot:
    "Divisores de um só número grande: use `factorization`. Índices que são máscaras de bits: use `subset-zeta`.",
  io: "Entrada: `vector<long long>` de tamanho `n + 1`, em que o índice 0 é ignorado; as duas convoluções recebem dois do mesmo tamanho.\nSaída: as somas mudam o vetor no lugar e `inverse = true` as desfaz; `gcdConv` e `lcmConv` devolvem um vetor novo, com 0 no índice 0.\nBordas: na `lcmConv`, o par cujo mmc passa de `n` se perde; `soma|a| * soma|b|` deve ficar abaixo de 9,2·10^18.\nEfeitos: `divisorSum` e `multipleSum` sobrescrevem a entrada; as convoluções recebem cópias.",
  complexity: { time: "O(n log log n)", memory: "O(n)" },
  example: { title: "Índices de 1 a 6", code: example },
  visuals: [
    {
      kind: "steps",
      title: "divisorSum de seis uns",
      caption: "Um primo por vez: cada k·p soma o valor já acumulado em k.",
      columns: ["passo", "a[1..6]"],
      rows: [
        { cells: ["início", "1, 1, 1, 1, 1, 1"] },
        { cells: ["p = 2", "1, 2, 1, 3, 1, 2"] },
        { cells: ["p = 3", "1, 2, 2, 3, 1, 4"] },
        { cells: ["p = 5", "1, 2, 2, 3, 2, 4"] },
      ],
    },
  ],
  pitfalls: [
    "resposta deslocada de um → vetor de tamanho `n` com o número `i` na posição `i − 1` → use tamanho `n + 1` e o índice igual ao número",
    "pares faltando na `lcmConv` → o mmc deles passa de `n` → aumente `n` se eles contam",
    "contagem de pares com mdc `g` errada → cada par é ordenado e inclui `i = j` → ajuste para pares sem ordem com `(c[g] − diagonal) / 2`",
  ],
  verify: "https://judge.yosupo.jp/problem/gcd_convolution",
  stress: "math/divisor-zeta.cpp",
};
