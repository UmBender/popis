import type { LibraryDraft } from "../../model";
import code from "./sparse-table.cpp?raw";
import example from "./sparse-table.example.cpp?raw";

export const sparseTable: LibraryDraft = {
  id: "sparse-table",
  group: "structures",
  title: "Sparse table",
  archetype: "structure",
  origin: "dsa/sparse-table.cpp",
  author: "Gustavo Bender",
  date: "2026-12-19",
  code,
  when: "Muitas consultas de mínimo, máximo ou gcd num vetor que não muda.",
  whenNot:
    "Com atualizações, use a segment tree; para somas (não idempotente), um vetor de somas de prefixo.",
  io: "Entrada: `op` idempotente e o vetor.\nSaída: `query(l, r)` sobre `[l, r)`.\nBordas: exige `l < r`; o vetor vazio é aceito, mas não pode ser consultado.\nEfeitos: nenhum depois de construída.",
  complexity: { time: "O(n log n) para construir, O(1) por consulta", memory: "O(n log n)" },
  example: { title: "Mínimos de intervalos", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "query(1, 6) com dois blocos de 4",
      caption: "Os blocos se sobrepõem, e por isso op precisa ser idempotente.",
      diagram: {
        type: "memory",
        cells: ["5", "2", "4", "7", "1", "3"].map((value) => ({ value })),
        ranges: [
          { from: 1, to: 5, label: "t[2][1]", position: "top", halfOpen: true },
          { from: 2, to: 6, label: "t[2][2]", position: "bottom", halfOpen: true },
        ],
      },
    },
  ],
  pitfalls: [
    "soma maior que o esperado → a sobreposição conta elementos duas vezes → use só operações idempotentes",
    "crash em intervalo vazio → `__lg(0)` indefinido → garanta `l < r`",
  ],
  verify: "https://judge.yosupo.jp/problem/staticrmq",
  stress: "structures/sparse-table.cpp",
};
