import type { LibraryDraft } from "../../model";
import code from "./permutation-index.cpp?raw";
import example from "./permutation-index.example.cpp?raw";

export const permutationIndex: LibraryDraft = {
  id: "permutation-index",
  group: "math",
  title: "Índice de permutação",
  archetype: "math",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "Numerar permutações de até 20 elementos na ordem lexicográfica, na base fatorial: estado compacto em BFS e DP, ou pular direto para a k-ésima.",
  whenNot:
    "Para `n` maior o índice não cabe em 64 bits: calcule-o com módulo primo, contando os menores não usados com `fenwick-tree`.",
  io: "Entrada: permutação de `0..n−1` com `n ≤ 20`, ou `n` e `0 ≤ k < n!`.\nSaída: o índice em `[0, n!)`, ou a permutação.\nBordas: `n = 0` tem uma permutação, de índice 0.\nEfeitos: nenhum.",
  complexity: { time: "O(n) o índice, O(n²) a inversa", memory: "O(n)" },
  example: { title: "Índice, a k-ésima permutação e ida e volta com n = 20", code: example },
  visuals: [
    {
      kind: "steps",
      title: "permutationIndex({2, 0, 1})",
      caption: "Cada dígito conta os valores livres menores que p[i]; o peso é (n − 1 − i)!.",
      columns: ["p[i]", "dígito × peso"],
      rows: [
        { cells: ["2", "2 × 2!"] },
        { cells: ["0", "0 × 1!"] },
        { cells: ["1", "0 × 0!"] },
        { cells: ["índice", "4"] },
      ],
    },
  ],
  pitfalls: [
    "índice errado → os valores são `1..n` → subtraia 1 antes",
    "lixo com `k` grande → `k ≥ n!` → confira o limite antes de chamar",
    "BFS sem memória → 12! já são 479 milhões de estados → guarde os visitados em bits",
  ],
  stress: "math/permutation-index.cpp",
};
