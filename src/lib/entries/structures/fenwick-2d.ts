import type { LibraryDraft } from "../../model";
import code from "./fenwick-2d.cpp?raw";
import example from "./fenwick-2d.example.cpp?raw";

export const fenwick2d: LibraryDraft = {
  id: "fenwick-2d",
  group: "structures",
  title: "Fenwick tree 2D",
  archetype: "structure",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-23",
  code,
  when: "Somas em retângulos de uma grade `h × w` com atualizações pontuais intercaladas, quando a grade inteira cabe na memória.",
  whenNot:
    "A memória é `h·w`: com coordenadas grandes (10⁵ × 10⁵) ela estoura, então comprima as coordenadas ou processe offline. Em uma dimensão, use `fenwick-tree`. Sem atualizações, uma soma de prefixos 2D responde em O(1).",
  io: "Entrada: dimensões `h` e `w`; `add(x, y, v)` com `0 <= x < h` e `0 <= y < w`.\nSaída: `sum(x, y)` é a soma de `[0, x) × [0, y)`; `sum(x1, y1, x2, y2)`, a de `[x1, x2) × [y1, y2)`.\nBordas: retângulo vazio soma 0; `x1 <= x2` e `y1 <= y2`; a soma precisa caber em `T`.\nEfeitos: `add` acumula, não substitui.",
  complexity: { time: "O(log h · log w) por `add` e por `sum`", memory: "O(h · w)" },
  example: { title: "Somas de retângulos numa grade 4 × 5", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "Os blocos de uma dimensão",
      caption:
        "Numa dimensão de tamanho 4, cada posição de t guarda um bloco, e sum(3, …) soma [0, 2) e [2, 3). Em duas, cada célula guarda o retângulo bloco de x × bloco de y, e a consulta combina os blocos dos dois lados.",
      diagram: {
        type: "tree",
        nodes: [
          { id: "3", label: "t3: [0,4)" },
          { id: "1", label: "t1: [0,2)", parent: "3", side: "left" },
          { id: "2", label: "t2: [2,3)", parent: "3", side: "right" },
          { id: "0", label: "t0: [0,1)", parent: "1", side: "left" },
        ],
      },
    },
  ],
  pitfalls: [
    "memory limit exceeded → `h·w` células são alocadas de uma vez → comprima coordenadas ou mude para uma solução offline",
    "soma deslocada de uma linha ou coluna → os limites superiores são exclusivos → para o retângulo fechado, passe `x2 + 1` e `y2 + 1`",
    "atribuição que soma em cima → `add` acumula → passe a diferença entre o valor novo e o antigo",
  ],
  stress: "structures/fenwick-2d.cpp",
};
