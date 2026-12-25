import type { LibraryDraft } from "../../model";
import code from "./functional-graph.cpp?raw";
import example from "./functional-graph.example.cpp?raw";

export const functionalGraph: LibraryDraft = {
  id: "functional-graph",
  group: "graphs",
  title: "Grafo funcional",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "Todo vértice tem grau de saída 1 (`f[v]`): permutações, iteração de uma função, o `k`-ésimo sucessor com `k` enorme.",
  whenNot:
    "Vértices com várias saídas: use `scc`. Numa árvore só para subir ancestrais, o `lca` basta.",
  io: "Entrada: `f` com `f[v]` em `[0, n)`.\nSaída: `cycles` (na ordem de `f`) e, por vértice, `cyc`, `dist` até o ciclo e `pos` da entrada; `jump(v, k)` aplica `f` `k` vezes, com `0 ≤ k ≤ 10¹⁸`.\nBordas: um laço `f[v] = v` é um ciclo de tamanho 1; `n = 0` não tem ciclos.\nEfeitos: guarda a tabela de saltos.",
  complexity: { time: "O(n log n) para montar; jump em O(log n)", memory: "O(n log n)" },
  example: { title: "Uma cauda, um ciclo e um laço", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "Grafo do exemplo",
      caption: "Ciclo 1 → 2 → 3 → 1; 0 e 4 são caudas; 5 aponta para si, um ciclo de tamanho 1.",
      diagram: {
        type: "graph",
        nodes: [
          { id: "0", label: "0", x: 0, y: 0 },
          { id: "1", label: "1", x: 1, y: 0 },
          { id: "2", label: "2", x: 2, y: 0 },
          { id: "3", label: "3", x: 1, y: 1 },
          { id: "4", label: "4", x: 0, y: 1 },
          { id: "5", label: "5", x: 3, y: 1 },
        ],
        edges: [
          { from: "0", to: "1", directed: true },
          { from: "1", to: "2", tone: "correct", directed: true },
          { from: "2", to: "3", tone: "correct", directed: true },
          { from: "3", to: "1", tone: "correct", directed: true },
          { from: "4", to: "3", directed: true },
        ],
      },
    },
  ],
  pitfalls: [
    "posição errada depois de muitos passos → o resto foi tirado antes de descontar a cauda → primeiro `k - dist[v]`, depois o módulo",
    "pilha estoura em cauda longa → DFS recursiva → siga `f` num laço",
    "resultado errado com `k` grande → `k` guardado em `int` → passe `long long`; na cauda, a tabela de saltos sobe menos de `n` passos",
  ],
  stress: "graphs/functional-graph.cpp",
};
