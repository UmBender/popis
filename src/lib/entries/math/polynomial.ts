import type { LibraryDraft } from "../../model";
import code from "./polynomial.cpp?raw";
import example from "./polynomial.example.cpp?raw";

export const polynomial: LibraryDraft = {
  id: "polynomial",
  group: "math",
  title: "Aritmética de polinômios",
  archetype: "math",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-25",
  code,
  when: "Contas com polinômios de grau pequeno (até alguns milhares): avaliar, somar, multiplicar, derivar, integrar e dividir. `T` é um corpo, como `double` ou um inteiro modular primo.",
  whenNot:
    "Produto de grau grande: use `ntt` (módulo primo) ou `fft` (reais e inteiros limitados). `T` inteiro comum não serve para `integral` e `divmod`, que dividem.",
  io: "Entrada: coeficientes com `a[i]` multiplicando `x^i`.\nSaída: polinômios sem zeros à esquerda (o nulo tem `a` vazio), ou o valor em `x`.\nBordas: `divRoot(r)` devolve quociente e resto `p(r)`; `divmod(q)` pede `q != 0`.\nEfeitos: nenhum, as operações devolvem cópias.",
  complexity: { time: "O(n) ou O(n · m)", memory: "O(n + m)" },
  example: { title: "Avaliar e dividir x² − 3x + 2", code: example },
  visuals: [
    {
      kind: "steps",
      title: "divRoot: x² − 3x + 2 por x − 1",
      caption: "Cada carry vira um coeficiente do quociente, e o último é o resto p(1).",
      columns: ["coeficiente", "conta", "carry"],
      rows: [
        { cells: ["x²: 1", "desce", "1"] },
        { cells: ["x: −3", "−3 + 1 · 1", "−2"] },
        { cells: ["1: 2", "2 + (−2) · 1", "0 (resto)"] },
      ],
    },
  ],
  pitfalls: [
    "grau errado → zeros à esquerda depois de mexer em `a` → construa outro `Polynomial`",
    "lixo nos `double` → o resto quase nulo não é aparado → compare com tolerância",
    "divisão por zero → `divmod` com `q` nulo, ou `integral` num módulo menor que o grau → confira antes",
  ],
  stress: "math/polynomial.cpp",
};
