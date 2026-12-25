import type { LibraryDraft } from "../../model";
import code from "./static-cht.cpp?raw";
import example from "./static-cht.example.cpp?raw";

export const staticCht: LibraryDraft = {
  id: "static-cht",
  group: "structures",
  title: "Envoltória estática de retas",
  archetype: "structure",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-25",
  code,
  when: "Máximo (ou mínimo) de `k·x + m` em muitos pontos `x`, com todas as retas conhecidas antes da primeira consulta, ou quando se quer a lista de trechos da envoltória.",
  whenNot:
    "Se há inserções entre as consultas, use `line-container`. Se as retas valem só num intervalo de `x`, use `li-chao`.",
  io: "Entrada: os pares `(k, m)`, em qualquer ordem, todas conhecidas antes. De inclinações iguais, só a de maior `m` fica.\nSaída: `query(x)` é o maior `k·x + m`; `pieces()` lista, em `x` crescente, a reta ótima e o primeiro `x` inteiro de cada trecho, o primeiro em `LLONG_MIN`.\nBordas: `query` exige ao menos uma reta; sem retas, `pieces()` é vazia; o valor precisa caber em `long long`.\nEfeitos: nenhum depois de construída.",
  complexity: {
    time: "O(n log n) para construir e O(log n) por `query`",
    memory: "O(n)",
  },
  example: { title: "Três trechos e uma reta descartada", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "Busca binária nos trechos de -x, 2 e x",
      caption:
        "Os trechos ficam em ordem de `x`: antes de -1 vence -x, até 2 vence a constante 2, e de 3 em diante vence x. O começo de cada um é a divisão com piso da diferença dos `m` pela dos `k`, mais 1.",
      diagram: {
        type: "tree",
        nodes: [
          { id: "1", label: "-1: 2" },
          { id: "2", label: "-inf: -x", parent: "1", side: "left" },
          { id: "3", label: "3: x", parent: "1", side: "right" },
        ],
      },
    },
  ],
  pitfalls: [
    "começo de trecho errado com negativos → `/` em C++ arredonda para zero → use a divisão com piso",
    "divisão por zero → inclinações iguais → descarte antes todas menos a de maior `m`",
    "overflow na interseção → a diferença dos `m` passa de `long long` → faça a conta em `__int128`",
    "mínimo pedido → a envoltória é de máximo → insira `(-k, -m)` e negue a resposta",
  ],
  verify: "https://judge.yosupo.jp/problem/line_add_get_min",
  stress: "structures/static-cht.cpp",
};
