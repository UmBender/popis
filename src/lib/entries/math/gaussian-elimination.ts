import type { LibraryDraft } from "../../model";
import code from "./gaussian-elimination.cpp?raw";
import example from "./gaussian-elimination.example.cpp?raw";

export const gaussianElimination: LibraryDraft = {
  id: "gaussian-elimination",
  group: "math",
  title: "Eliminação gaussiana",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "Sistema linear com até algumas centenas de incógnitas: posto, uma solução e todas as outras pelo núcleo. Também esperanças em cadeias com ciclos.",
  whenNot:
    "Só XOR de números: use `xor-basis`. Matriz tridiagonal ou sistema acíclico: resolva por substituição em tempo linear.",
  io: "Entrada: `a` com `n` linhas de `m` colunas e `b` com `n` valores; `T` é `double`, `long double` ou um tipo de corpo como o `ModInt` do verbete `modint` com módulo primo.\nSaída: `rank`, `ok`, uma solução `x` e a base `basis` do núcleo (soluções infinitas quando ela não é vazia).\nBordas: sem solução, `ok` é falso e `x` fica vazio; `n = 0` dá `m = 0`; em `double`, valor até 1e-9 em módulo conta como zero.\nEfeitos: trabalha em cópias de `a` e `b`.",
  complexity: { time: "O(n m min(n, m))", memory: "O(n m)" },
  example: { title: "Solução única, infinitas e nenhuma", code: example },
  visuals: [
    {
      kind: "steps",
      title: "x + y + z = 6, x + 2y + 3z = 14, 2x + 3y + 4z = 20",
      caption:
        "A terceira linha é a soma das outras: posto 2. Com z = 0, x = (-2, 8, 0); o núcleo é (1, -2, 1).",
      columns: ["passo", "linhas aumentadas [a | b]"],
      rows: [
        { cells: ["início", "[1 1 1 | 6] [1 2 3 | 14] [2 3 4 | 20]"] },
        { cells: ["pivô coluna x", "[1 1 1 | 6] [0 1 2 | 8] [0 1 2 | 8]"] },
        { cells: ["pivô coluna y", "[1 0 -1 | -2] [0 1 2 | 8] [0 0 0 | 0]"] },
        { cells: ["z é livre", "x = -2 + z, y = 8 - 2z"] },
      ],
    },
  ],
  pitfalls: [
    "posto maior do que o certo em `double` → erro de arredondamento acima da tolerância fixa de 1e-9 → normalize a escala, ajuste `eps` ou, se precisar de resposta exata, use `modint` com primo",
    "divisão errada ou `inv` igual a 0 → `ModInt` com módulo composto → só vale em corpo: use módulo primo",
    "falha de segmentação ao ler `x` → o sistema não tem solução e `x` está vazio → teste `ok` antes",
  ],
  verify: "https://judge.yosupo.jp/problem/system_of_linear_equations",
  stress: "math/gaussian-elimination.cpp",
};
