import type { LibraryDraft } from "../../model";
import code from "./dsu.cpp?raw";
import example from "./dsu.example.cpp?raw";

export const dsu: LibraryDraft = {
  id: "dsu",
  group: "structures",
  title: "DSU (union-find)",
  archetype: "structure",
  origin: "dsa/dsu.cpp",
  author: "Gustavo Bender",
  date: "2026-12-19",
  code,
  when: "Componentes conexas com arestas só sendo adicionadas, Kruskal, classes de equivalência.",
  whenNot:
    "Se arestas são removidas, use DSU com rollback e processe as consultas offline; para caminhos no grafo, use BFS/DFS.",
  io: "Entrada: `n` e pares `(a, b)` em `[0, n)`.\nSaída: `unite` devolve `false` se já estavam juntos; `size`, `count`, `groups`.\nBordas: `n = 0` é válido; índices fora da faixa não são checados.\nEfeitos: `find` comprime o caminho, então muda `p`.",
  complexity: { time: "O(α(n)) amortizado por operação", memory: "O(n)" },
  example: { title: "Unindo pares", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "O vetor p depois de unir 0-1, 2-3 e 1-3",
      caption: "Raiz guarda o tamanho negativo; os outros guardam o pai.",
      diagram: {
        type: "tree",
        nodes: [
          { id: "0", label: "0", note: "p = -4" },
          { id: "1", label: "1", parent: "0" },
          { id: "2", label: "2", parent: "0" },
          { id: "3", label: "3", parent: "2" },
        ],
      },
    },
  ],
  pitfalls: [
    "componentes não se juntam → `p[a] = b` sem chamar `find` → sempre use `unite`",
    "tamanho negativo ou absurdo → leitura direta de `p[x]` → use `size(x)`",
  ],
  verify: "https://judge.yosupo.jp/problem/unionfind",
  stress: "structures/dsu.cpp",
};
