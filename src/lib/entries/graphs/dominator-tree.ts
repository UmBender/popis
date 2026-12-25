import type { LibraryDraft } from "../../model";
import code from "./dominator-tree.cpp?raw";
import example from "./dominator-tree.example.cpp?raw";

export const dominatorTree: LibraryDraft = {
  id: "dominator-tree",
  group: "graphs",
  title: "Árvore de dominadores (Lengauer-Tarjan)",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-25",
  code,
  when: "Saber quais vértices estão em todo caminho de `s` até `v` num grafo dirigido: `u` domina `v` se não há como chegar em `v` sem passar por `u`.",
  whenNot:
    "Grafo não dirigido pede `block-cut-tree`; num grafo acíclico basta o `lca` dos predecessores em ordem topológica.",
  io: "Entrada: lista de adjacência dirigida e a origem `s`.\nSaída: o dominador imediato de cada vértice; `idom[s] == s` e `-1` nos inalcançáveis.\nBordas: laços e paralelas não mudam nada.\nEfeitos: não altera o grafo; a compressão de caminho é recursiva.",
  complexity: { time: "O((V + E) log V)", memory: "O(V + E)" },
  example: { title: "Dois caminhos que se juntam, um ciclo e um inalcançável", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "Grafo do exemplo e o dominador imediato",
      caption:
        "Há dois caminhos de 1 a 4, então quem domina 4 é 1, e não 2 ou 3; o 6 é inalcançável.",
      diagram: {
        type: "graph",
        nodes: [
          { id: "0", label: "0", x: 0, y: 1, note: "raiz" },
          { id: "1", label: "1", x: 1, y: 1, note: "idom 0" },
          { id: "2", label: "2", x: 2, y: 0, note: "idom 1" },
          { id: "3", label: "3", x: 2, y: 2, note: "idom 1" },
          { id: "4", label: "4", x: 3, y: 1, note: "idom 1" },
          { id: "5", label: "5", x: 4, y: 1, note: "idom 4" },
          { id: "6", label: "6", x: 4, y: 2, note: "idom -1", tone: "warning" },
        ],
        edges: [
          { from: "0", to: "1", directed: true, tone: "correct" },
          { from: "1", to: "2", directed: true, tone: "correct" },
          { from: "1", to: "3", directed: true, tone: "correct" },
          { from: "2", to: "4", directed: true },
          { from: "3", to: "4", directed: true },
          { from: "4", to: "5", directed: true, tone: "correct" },
          { from: "4", to: "1", directed: true },
          { from: "6", to: "5", directed: true },
        ],
      },
    },
  ],
  pitfalls: [
    "o dominador não é o pai na DFS → um segundo caminho pode contornar o pai → use só a saída da função",
    "laço sem fim ao subir pela árvore → a raiz aponta para si mesma → pare quando `v == s`",
    "`-1` usado como índice → vértice inalcançável não tem dominador → confira antes de subir",
    "queria o vértice em todo caminho até um destino → isso é a cadeia de `idom` a partir do destino → não teste vértice por vértice",
  ],
  stress: "graphs/dominator-tree.cpp",
};
