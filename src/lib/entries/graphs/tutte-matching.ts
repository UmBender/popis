import type { LibraryDraft } from "../../model";
import code from "./tutte-matching.cpp?raw";
import example from "./tutte-matching.example.cpp?raw";

export const tutteMatching: LibraryDraft = {
  id: "tutte-matching",
  group: "graphs",
  title: "Tamanho do matching geral (matriz de Tutte)",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "Só o tamanho do matching máximo num grafo qualquer, com código curto: metade do posto de uma matriz antissimétrica aleatória módulo primo. É Monte Carlo com seed fixa.",
  whenNot: "Dá apenas o tamanho; para os pares, use `general-matching`.",
  io: "Entrada: `n` e `edges`, arestas não dirigidas entre `0..n-1`.\nSaída: o número de arestas de um matching máximo.\nBordas: laços e arestas repetidas não mudam o resultado; `n = 0` dá 0.\nEfeitos: nenhum; a seed é fixa, então a mesma entrada dá sempre a mesma resposta.",
  complexity: { time: "O(n³)", memory: "O(n²)" },
  example: { title: "Triângulo com e sem caudas", code: example },
  visuals: [
    {
      kind: "steps",
      title: "Do grafo ao posto",
      columns: ["Passo", "O que acontece"],
      rows: [
        {
          cells: [
            "Matriz de Tutte",
            "Cada aresta u-v ganha um valor aleatório x em a[u][v] e -x em a[v][u].",
          ],
        },
        {
          cells: [
            "Eliminação de Gauss",
            "O posto é calculado módulo p = 2³¹ - 1. Ele é sempre par.",
          ],
        },
        { cells: ["Tamanho", "O matching máximo tem posto / 2 arestas, salvo azar no sorteio."] },
      ],
    },
  ],
  pitfalls: [
    "resposta menor que a certa → o sorteio anulou um determinante, chance de cerca de n / p, sempre para menos → repita com outra seed",
    "tempo estourado → n grande demais para O(n³) → use `general-matching`",
    "índice fora do intervalo → vértices numerados de 1 → subtraia 1 antes de chamar",
  ],
  verify: "https://judge.yosupo.jp/problem/general_matching",
  stress: "graphs/tutte-matching.cpp",
};
