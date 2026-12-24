import type { LibraryDraft } from "../../model";
import code from "./matrix.cpp?raw";
import example from "./matrix.example.cpp?raw";

export const matrix: LibraryDraft = {
  id: "matrix",
  group: "math",
  title: "Matriz e potência rápida",
  archetype: "math",
  origin: "math/matrix.cpp",
  author: "Gustavo Bender",
  date: "2026-12-22",
  code,
  when: "Recorrência linear com `n` enorme, em O(k³ log n), ou contar caminhos de comprimento fixo num grafo pequeno.",
  whenNot:
    "`n` pequeno: itere a recorrência em O(n k). `k` grande (centenas) com `n` enorme: use um método de recorrência linear em O(k² log n).",
  io: "Entrada: `Matrix<T>` por tamanho ou por linhas; `T` pode ser o `ModInt` do verbete `modint`, `long long` ou `long double`.\nSaída: `+`, `-`, `*`, produto por vetor, `pow(e)`, `identity(k)` e `transpose()`.\nBordas: `pow` pede matriz quadrada e `e >= 0`; tamanhos incompatíveis não são checados.\nEfeitos: cada operação devolve uma matriz nova.",
  complexity: { time: "O(n m k) por produto, O(k³ log e) por potência", memory: "O(n m)" },
  example: { title: "Fibonacci com n grande", code: example },
  visuals: [
    {
      kind: "steps",
      title: "pow(5) de M = [[1, 1], [1, 0]]",
      caption: "5 = 101 em binário: entram em r as potências M e M^4, e r = M^5.",
      columns: ["e", "r", "b"],
      rows: [
        { cells: ["5", "I", "M = [[1,1],[1,0]]"] },
        { cells: ["2", "M", "M^2 = [[2,1],[1,1]]"] },
        { cells: ["1", "M", "M^4 = [[5,3],[3,2]]"] },
        { cells: ["0", "M^5 = [[8,5],[5,3]]", "M^4"] },
      ],
    },
  ],
  pitfalls: [
    "valores errados ou negativos → `long long` sem módulo estoura rápido → use o `ModInt` do verbete `modint`",
    "lixo ou falha de segmentação → `pow` em matriz não quadrada ou tamanhos incompatíveis → monte a transição como `k x k`",
    "laço que não termina → `pow` com `e < 0` → passe só `e >= 0`",
  ],
  verify: "https://judge.yosupo.jp/problem/pow_of_matrix",
  stress: "math/matrix.cpp",
};
