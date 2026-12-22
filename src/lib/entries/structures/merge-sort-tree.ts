import type { LibraryDraft } from "../../model";
import code from "./merge-sort-tree.cpp?raw";
import example from "./merge-sort-tree.example.cpp?raw";

export const mergeSortTree: LibraryDraft = {
  id: "merge-sort-tree",
  group: "structures",
  title: "Merge sort tree",
  archetype: "structure",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-22",
  code,
  when: "Contar, num intervalo de um vetor que não muda, quantos elementos são menores que `x` ou estão em `[lo, hi)`, com respostas na hora (online).",
  whenNot:
    "Se dá para ler todas as consultas antes, ordene-as por valor e use uma Fenwick, com O(log n) por consulta e memória O(n). Com atualizações, esta árvore não serve.",
  io: "Entrada: o vetor; `T` só precisa de `operator<`.\nSaída: `countLess(l, r, x)` conta os `< x` em `[l, r)`; `countRange(l, r, lo, hi)` conta os que estão em `[lo, hi)`.\nBordas: intervalo vazio e vetor vazio dão 0; `countRange` exige `lo <= hi`.\nEfeitos: nenhum depois de construída.",
  complexity: { time: "O(n log n) para construir, O(log² n) por consulta", memory: "O(n log n)" },
  example: { title: "Menores, numa faixa e maiores", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "Os blocos ordenados de 3 1 4 1",
      caption:
        "Cada nó é o merge dos dois filhos. A consulta soma uma busca binária em cada um dos O(log n) nós que cobrem o intervalo.",
      diagram: {
        type: "tree",
        nodes: [
          { id: "1", label: "1 1 3 4" },
          { id: "2", label: "1 3", parent: "1", side: "left" },
          { id: "3", label: "1 4", parent: "1", side: "right" },
          { id: "4", label: "3", parent: "2", side: "left" },
          { id: "5", label: "1", parent: "2", side: "right" },
          { id: "6", label: "4", parent: "3", side: "left" },
          { id: "7", label: "1", parent: "3", side: "right" },
        ],
      },
    },
  ],
  pitfalls: [
    "contagem sem os iguais a `x` → `countLess` é estrito → para `<= x` com inteiros, passe `x + 1`",
    "contagem negativa → `countRange` com `lo > hi` → garanta `lo <= hi` antes de chamar",
    "memória estourada → cada elemento aparece em O(log n) nós → com `n` grande, use `int` ou resolva offline com Fenwick",
  ],
  verify: "https://www.spoj.com/problems/KQUERY/",
  stress: "structures/merge-sort-tree.cpp",
};
