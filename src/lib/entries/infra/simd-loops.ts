import type { LibraryDraft } from "../../model";
import code from "./simd-loops.cpp?raw";
import example from "./simd-loops.example.cpp?raw";

export const simdLoops: LibraryDraft = {
  id: "simd-loops",
  group: "infra",
  title: "Laços com SIMD",
  archetype: "infra",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-25",
  code,
  when: "Somas e máximos repetidos sobre vetores grandes numa solução O(n²) que quase passa.",
  whenNot:
    "Quando o laço simples basta: o compilador já vetoriza muito com `-O3`, e os `pragma` sozinhos costumam resolver.",
  io: "Entrada: ponteiro para `n` inteiros de 32 bits.\nSaída: a soma em 64 bits e o máximo.\nBordas: `n = 0` dá soma 0 e máximo `INT_MIN`.\nEfeitos: os `pragma` valem para todo o código depois deles.",
  complexity: { time: "O(n): 8 valores por instrução no máximo, 4 na soma", memory: "O(1)" },
  example: {
    title: "Soma que passa de 32 bits e máximo",
    code: example,
    input: "6\n2000000000 2000000000 -5 7 3 1\n",
  },
  visuals: [],
  pitfalls: [
    "erro de execução (instrução ilegal) → o juiz não tem AVX2 → apague o `pragma` de `target` e use o laço comum",
    "falha de segmentação com `_mm256_load_si256` → a leitura alinhada exige alinhamento de 32 bytes → use `loadu`",
    "faltam os últimos elementos → o laço vetorial só cobre blocos inteiros → some o resto num laço comum",
    "soma errada → lanes de 32 bits estouram → converta para 64 bits antes de somar",
  ],
  stress: "infra/simd-loops.cpp",
};
