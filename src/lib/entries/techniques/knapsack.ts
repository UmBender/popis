import type { LibraryDraft } from "../../model";
import code from "./knapsack.cpp?raw";
import example from "./knapsack.example.cpp?raw";

export const knapsack: LibraryDraft = {
  id: "knapsack",
  group: "techniques",
  title: "Mochila 0/1",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-19",
  code,
  when: "Escolher itens, cada um no máximo uma vez, sem passar de uma capacidade pequena o bastante para ser índice.",
  whenNot:
    "Com capacidade enorme, indexe por valor ou use meet-in-the-middle; com itens ilimitados, percorra `c` para cima.",
  io: "Entrada: pesos `>= 0`, valores e capacidade `cap >= 0`.\nSaída: `dp` de tamanho `cap + 1`, com o maior valor de peso total até `c`.\nBordas: sem itens, tudo é 0; item de valor negativo nunca entra.\nEfeitos: nenhum.",
  complexity: { time: "O(n · cap)", memory: "O(cap)" },
  example: { title: "Três itens, capacidade 6", code: example },
  visuals: [
    {
      kind: "steps",
      title: "dp[0..6] depois de cada item",
      columns: ["item (peso, valor)", "dp"],
      rows: [
        { cells: ["nenhum", "0 0 0 0 0 0 0"] },
        { cells: ["(3, 4)", "0 0 0 4 4 4 4"] },
        { cells: ["(4, 5)", "0 0 0 4 5 5 5"] },
        { cells: ["(2, 3)", "0 0 3 4 5 7 8"] },
      ],
    },
  ],
  pitfalls: [
    "item usado várias vezes → `c` percorrido para cima → percorra de `cap` até o peso",
    "memória estourada → `cap` grande demais para um vetor → troque o índice para o valor total",
  ],
  stress: "techniques/knapsack.cpp",
};
