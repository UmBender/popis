import type { LibraryDraft } from "../../model";
import code from "./tridiagonal.cpp?raw";
import example from "./tridiagonal.example.cpp?raw";

export const tridiagonal: LibraryDraft = {
  id: "tridiagonal",
  group: "math",
  title: "Sistema tridiagonal",
  archetype: "math",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "Cada incógnita só se liga às vizinhas: passeio aleatório numa linha, splines e difusão em uma dimensão, com `n` até milhões.",
  whenNot:
    "Matriz densa ou com poucas entradas fora das três diagonais: use `gaussian-elimination` ou elimine as extras à parte.",
  io: "Entrada: `diag` e `b` com `n` valores; `sup[i] = A[i][i+1]` e `sub[i] = A[i+1][i]` com n − 1 valores cada.\nSaída: o vetor `x` de `n` valores.\nBordas: `n = 0` devolve vazio; o algoritmo não troca linhas, então exige diagonal dominante (ou pivôs não nulos).\nEfeitos: os vetores de entrada não mudam.",
  complexity: { time: "O(n)", memory: "O(n)" },
  example: { title: "Tempo esperado de um passeio aleatório", code: example },
  visuals: [
    {
      kind: "steps",
      title: "Passeio aleatório em 0..4",
      caption: "A ida zera a diagonal inferior; a volta resolve de baixo para cima.",
      columns: ["i", "pivô", "b", "E[i]"],
      rows: [
        { cells: ["1", "1", "1", "3"] },
        { cells: ["2", "3/4", "3/2", "4"] },
        { cells: ["3", "2/3", "2", "3"] },
      ],
    },
  ],
  pitfalls: [
    "resposta deslocada → `sup` e `sub` trocados ou com `n` valores → siga a ordem `diag, sup, sub, b`, as duas com n − 1",
    "`inf` ou `nan` → pivô zero, porque não há troca de linhas → exija diagonal dominante ou use `gaussian-elimination`",
    "sistema cíclico → `A[0][n-1]` não nulo não é tridiagonal → trate os cantos à parte",
  ],
  verify: "https://en.wikipedia.org/wiki/Tridiagonal_matrix_algorithm",
  stress: "math/tridiagonal.cpp",
};
