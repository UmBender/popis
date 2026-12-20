import type { LibraryDraft } from "../../model";
import code from "./mod-inverse.cpp?raw";
import example from "./mod-inverse.example.cpp?raw";

export const modInverse: LibraryDraft = {
  id: "mod-inverse",
  group: "math",
  title: "Inverso modular (Euclides estendido)",
  archetype: "math",
  origin: "math/egcd.cpp",
  author: "Gustavo Bender",
  date: "2026-12-19",
  code,
  when: "Inverso com módulo qualquer, ou resolver `a*x + b*y = gcd(a, b)`.",
  whenNot:
    "Com `ModInt` no código, `ModInt::inv` (ou `/`) já faz essa conta. Para os inversos de `1..n`, use a tabela do verbete de combinações.",
  io: "Entrada: `egcd(a, b, x, y)` com `a, b >= 0`; `invMod(a, m)` com `m >= 1` e `a` de qualquer sinal.\nSaída: `egcd` devolve o gcd e preenche `x, y`; `invMod` devolve o inverso em `[0, m)`.\nBordas: `invMod` devolve -1 se `gcd(a, m) != 1`; `m = 1` dá 0.\nEfeitos: `egcd` escreve em `x` e `y`.",
  complexity: { time: "O(log min(a, b))", memory: "O(log min(a, b)) de recursão" },
  example: { title: "Bézout e inverso", code: example },
  visuals: [
    {
      kind: "steps",
      title: "A volta da recursão em invMod(10, 17)",
      caption: "Cada linha satisfaz a*x + b*y = 1. No fim x = -5, e -5 mod 17 = 12.",
      columns: ["a", "b", "x", "y"],
      rows: [
        { cells: ["1", "0", "1", "0"] },
        { cells: ["3", "1", "0", "1"] },
        { cells: ["7", "3", "1", "-2"] },
        { cells: ["10", "7", "-2", "3"] },
        { cells: ["17", "10", "3", "-5"] },
        { cells: ["10", "17", "-5", "3"] },
      ],
    },
  ],
  pitfalls: [
    "usa -1 como se fosse um inverso → `a` e `m` não são coprimos → teste o retorno antes de multiplicar",
    "x negativo vira índice ou resposta → o `x` de Bézout tem sinal → use `invMod`, que normaliza para `[0, m)`",
  ],
  stress: "math/mod-inverse.cpp",
};
