import type { LibraryDraft } from "../../model";
import code from "./interval-set.cpp?raw";
import example from "./interval-set.example.cpp?raw";

export const intervalSet: LibraryDraft = {
  id: "interval-set",
  group: "structures",
  title: "Conjunto de intervalos",
  archetype: "structure",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "Manter a união de intervalos `[l, r)` com inserções e remoções, sabendo o comprimento total coberto ou se um ponto está coberto: trechos pintados, horários ocupados, faixas reservadas.",
  whenNot:
    "Se cada trecho guarda um valor, use `interval-map`. Se todos os intervalos são conhecidos antes e não há remoção, basta ordenar e juntar.",
  io: "Entrada: intervalos semiabertos `[l, r)` em coordenadas quaisquer do tipo `T`.\nSaída: `contains(x)`, `total()` (soma dos comprimentos) e `intervals()` em ordem crescente.\nBordas: intervalo vazio (`l >= r`) não faz nada; intervalos encostados se juntam.\nEfeitos: `add` funde os intervalos que toca; `remove` pode partir um em dois.",
  complexity: {
    time: "O(log n) amortizado por `add` e `remove`, pois cada intervalo é apagado uma só vez; O(log n) por `contains`",
    memory: "O(n)",
  },
  example: {
    title: "Pintar e apagar trechos de uma cerca",
    code: example,
  },
  visuals: [
    {
      kind: "diagram",
      title: "Os intervalos guardados no map",
      caption:
        "Depois do exemplo, o map ordenado pelo início guarda três intervalos. add(4, 5) juntou [4, 5) a [1, 4), porque estão encostados, e remove(2, 3) partiu o resultado em [1, 2) e [3, 5).",
      diagram: {
        type: "tree",
        nodes: [
          { id: "b", label: "[3,5)" },
          { id: "a", label: "[1,2)", parent: "b", side: "left" },
          { id: "c", label: "[6,9)", parent: "b", side: "right" },
        ],
      },
    },
  ],
  pitfalls: [
    "ponto final contado a mais → os intervalos são semiabertos → para o intervalo fechado [a, b] de inteiros passe `add(a, b + 1)`",
    "total estoura → `T = int` com coordenadas grandes → use o padrão `long long`",
    "laço lento → chamou `intervals()` a cada operação, que copia tudo em O(n) → use `total()` e `contains`",
  ],
  stress: "structures/interval-set.cpp",
};
