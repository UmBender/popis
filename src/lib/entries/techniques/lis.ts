import type { LibraryDraft } from "../../model";
import code from "./lis.cpp?raw";
import example from "./lis.example.cpp?raw";

export const lis: LibraryDraft = {
  id: "lis",
  group: "techniques",
  title: "Maior subsequência crescente (LIS)",
  archetype: "algorithm",
  origin: "dsa/lis.cpp",
  author: "Gustavo Bender",
  date: "2026-12-19",
  code,
  when: "A maior cadeia crescente mantendo a ordem, ou o comprimento da que termina em cada posição.",
  whenNot:
    "Se os elementos têm de ser contíguos, um laço linear basta; com pesos por elemento, use uma Fenwick de máximo.",
  io: "Entrada: o vetor, `strict` e um comparador.\nSaída: `lis` devolve os índices de uma subsequência ótima e `lisEnding` o comprimento que termina em cada posição.\nBordas: vetor vazio dá resultado vazio.\nEfeitos: nenhum.",
  complexity: { time: "O(n log n)", memory: "O(n)" },
  example: { title: "Uma LIS e os comprimentos", code: example },
  visuals: [
    {
      kind: "steps",
      title: "O menor final de cada comprimento",
      caption: "O último estado não é uma subsequência: a resposta sai dos ponteiros para o pai.",
      columns: ["a[i]", "finais"],
      rows: [
        { cells: ["3", "3"] },
        { cells: ["1", "1"] },
        { cells: ["4", "1 4"] },
        { cells: ["1", "1 4"] },
        { cells: ["5", "1 4 5"] },
        { cells: ["9", "1 4 5 9"] },
        { cells: ["2", "1 2 5 9"] },
      ],
    },
  ],
  pitfalls: [
    "resposta menor que a esperada com repetidos → o padrão é estritamente crescente → passe `strict = false`",
    "valores estranhos na saída → `lis` devolve índices, não valores → leia `a[i]`",
  ],
  verify: "https://judge.yosupo.jp/problem/longest_increasing_subsequence",
  stress: "techniques/lis.cpp",
};
