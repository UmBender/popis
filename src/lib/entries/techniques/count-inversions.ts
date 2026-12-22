import type { LibraryDraft } from "../../model";
import code from "./count-inversions.cpp?raw";
import example from "./count-inversions.example.cpp?raw";

export const countInversions: LibraryDraft = {
  id: "count-inversions",
  group: "techniques",
  title: "Contagem de inversões (merge sort)",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-22",
  code,
  when: "Contar os pares `i < j` com `a[i] > a[j]`, que é também o mínimo de trocas de vizinhos para ordenar o vetor.",
  whenNot:
    "Para saber as inversões de cada elemento, ou com o vetor mudando, use uma Fenwick sobre os valores comprimidos. Para o mínimo de trocas entre posições quaisquer, conte os ciclos da permutação.",
  io: "Entrada: o vetor, por valor; `T` só precisa de `operator<`.\nSaída: o número de inversões, em `long long`.\nBordas: vetor vazio ou de um elemento dá 0; iguais não contam.\nEfeitos: nenhum; o vetor de quem chama não muda.",
  complexity: { time: "O(n log n)", memory: "O(n)" },
  example: { title: "Três vetores pequenos", code: example },
  visuals: [
    {
      kind: "steps",
      title: "Merge de 1 3 com 2 4",
      caption:
        "Quando sai um elemento da direita, ele é menor que todos os que restam na esquerda: cada um forma uma inversão.",
      columns: ["esquerda", "direita", "sai", "inversões"],
      rows: [
        { cells: ["1 3", "2 4", "1", "+0"] },
        { cells: ["3", "2 4", "2", "+1"] },
        { cells: ["3", "4", "3", "+0"] },
        { cells: ["", "4", "4", "+0"] },
      ],
    },
  ],
  pitfalls: [
    "resposta negativa → até n(n-1)/2 pares não cabem em `int` → guarde o resultado em `long long`",
    "contagem maior com repetidos → no empate saiu o da direita → no empate, tire o da esquerda (`a[j] < a[i]` estrito)",
  ],
  verify: "https://www.spoj.com/problems/INVCNT/",
  stress: "techniques/count-inversions.cpp",
};
