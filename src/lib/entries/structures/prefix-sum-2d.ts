import type { LibraryDraft } from "../../model";
import code from "./prefix-sum-2d.cpp?raw";
import example from "./prefix-sum-2d.example.cpp?raw";

export const prefixSum2d: LibraryDraft = {
  id: "prefix-sum-2d",
  group: "structures",
  title: "Soma de prefixos 2D",
  archetype: "structure",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-25",
  code,
  when: "Muitas somas de retângulos numa matriz que não muda.",
  whenNot: "Se a matriz recebe atualizações entre as consultas, use `fenwick-2d`.",
  io: "Entrada: a matriz `a[x][y]`, com linhas do mesmo tamanho.\nSaída: `sum(x1, y1, x2, y2)` sobre `[x1, x2) × [y1, y2)`, por inclusão e exclusão dos quatro cantos.\nBordas: a matriz vazia e o retângulo vazio dão 0; exige `0 ≤ x1 ≤ x2 ≤ h` e `0 ≤ y1 ≤ y2 ≤ w`.\nEfeitos: nenhum depois de construída.",
  complexity: { time: "O(h · w) para construir, O(1) por consulta", memory: "O(h · w)" },
  example: { title: "Somas de retângulos", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "sum(1, 1, 3, 3) numa matriz 3 × 3 de 1 a 9",
      caption:
        "Tira as duas faixas de fora e devolve o canto tirado duas vezes: 45 − 6 − 12 + 1 = 28.",
      diagram: {
        type: "tree",
        nodes: [
          { id: "s", label: "28" },
          { id: "a", label: "+45", parent: "s", note: "p[3][3]" },
          { id: "b", label: "−6", parent: "s", note: "p[1][3]" },
          { id: "c", label: "−12", parent: "s", note: "p[3][1]" },
          { id: "d", label: "+1", parent: "s", note: "p[1][1]" },
        ],
      },
    },
  ],
  pitfalls: [
    "soma estourada → `T` pequeno para a matriz inteira → use `long long`",
    "soma faltando a última linha ou coluna → limite tratado como fechado → passe `x2 + 1` e `y2 + 1`",
  ],
  stress: "structures/prefix-sum-2d.cpp",
};
