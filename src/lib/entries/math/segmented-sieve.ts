import type { LibraryDraft } from "../../model";
import code from "./segmented-sieve.cpp?raw";
import example from "./segmented-sieve.example.cpp?raw";

export const segmentedSieve: LibraryDraft = {
  id: "segmented-sieve",
  group: "math",
  title: "Crivo segmentado",
  archetype: "math",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "Primos de um intervalo longe da origem (`hi` até 1e12) ou todos até 1e9, sem um vetor do tamanho de `hi`.",
  whenNot: "Para fatorar cada número ou consultar o menor primo até uns 1e7, use `sieve`.",
  io: "Entrada: `0 ≤ lo`, `hi ≤ 1e12`; `n ≤ 1e9` em `primesUpTo`.\nSaída: os primos de `[lo, hi)`, ou os primos `≤ n`, em ordem.\nBordas: 0 e 1 não são primos; intervalo vazio dá vetor vazio.\nEfeitos: memória O(√hi + bloco) além da resposta.",
  complexity: {
    time: "O((hi − lo) log log hi + √hi) em faixas curtas",
    memory: "O(√hi + bloco) além da resposta",
  },
  example: { title: "Os primos logo abaixo de 1e12 e a contagem até um milhão", code: example },
  visuals: [
    {
      kind: "steps",
      title: "segmentedSieve(100, 120)",
      caption:
        "Só os primos até √119 riscam o bloco, cada um a partir do seu primeiro múltiplo nele.",
      columns: ["primo", "riscados"],
      rows: [
        { cells: ["2", "100, 102, …, 118"] },
        { cells: ["3", "102, 105, …, 117"] },
        { cells: ["5", "100, 105, 110, 115"] },
        { cells: ["7", "105, 112, 119"] },
        { cells: ["sobram", "101, 103, 107, 109, 113"] },
      ],
    },
  ],
  pitfalls: [
    "o próprio primo é riscado → começar em `p·⌈lo/p⌉` → comece no maior entre isso e `p²`",
    "0 e 1 aparecem como primos → nenhum primo os risca → suba `lo` para 2, como o template faz",
    "memória estourada em `primesUpTo(1e9)` → são 50 milhões de inteiros na resposta → se basta percorrer, processe bloco a bloco",
  ],
  stress: "math/segmented-sieve.cpp",
};
