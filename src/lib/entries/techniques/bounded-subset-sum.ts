import type { LibraryDraft } from "../../model";
import code from "./bounded-subset-sum.cpp?raw";
import example from "./bounded-subset-sum.example.cpp?raw";

export const boundedSubsetSum: LibraryDraft = {
  id: "bounded-subset-sum",
  group: "techniques",
  title: "Soma de subconjunto com pesos pequenos",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "Maior soma de subconjunto que não passa de `t`, com pesos pequenos e `t` grande demais para a DP O(n · t).",
  whenNot:
    "Com a soma total pequena, use `subset-sum-bitset`, que é mais simples e responde todas as somas. Com pesos grandes, use meet-in-the-middle. Não serve para pesos negativos nem devolve os itens.",
  io: "Entrada: pesos `>= 0` e `t >= 0`.\nSaída: a maior soma de subconjunto `<= t`.\nBordas: sem itens, 0; se tudo cabe, a soma total; peso maior que `t` é descartado logo no começo, e `max w` conta só os demais.\nEfeitos: nenhum.",
  complexity: { time: "O(n · max w)", memory: "O(n + max w)" },
  example: { title: "Três consultas, uma com t = 10^9", code: example },
  visuals: [
    {
      kind: "steps",
      title: "w = 5 7 4 6, t = 15: partir do prefixo guloso e equilibrar",
      columns: ["passo", "somas na janela (8, 22]"],
      rows: [
        { cells: ["prefixo guloso 5 + 7", "12"] },
        { cells: ["acrescentar 4", "12 16"] },
        { cells: ["16 passa de t: retirar 5 ou 7", "9 11 12 16"] },
        { cells: ["acrescentar 6 e reequilibrar", "9 11 12 13 15 16 17 18"] },
        { cells: ["maior soma até t", "15 = 5 + 4 + 6"] },
      ],
    },
  ],
  pitfalls: [
    "memória ou tempo estourados → maior peso enorme → o custo é O(n · max w), só compensa com pesos pequenos",
    "resposta errada → peso negativo → o método supõe pesos não negativos",
  ],
  stress: "techniques/bounded-subset-sum.cpp",
};
