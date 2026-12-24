import type { LibraryDraft } from "../../model";
import code from "./virtual-tree.cpp?raw";
import example from "./virtual-tree.example.cpp?raw";

export const virtualTree: LibraryDraft = {
  id: "virtual-tree",
  group: "graphs",
  title: "Árvore virtual",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "Várias consultas sobre `k` vértices de uma árvore, com a soma dos `k` limitada: uma DP por consulta só no que importa.",
  whenNot: "Uma única DP na árvore toda já basta; para um par de vértices, só o LCA.",
  io: "Entrada: os vértices `vs`, a pré-ordem `tin` e uma função `lca(u, v)` (o verbete `lca` serve).\nSaída: os vértices da árvore comprimida em ordem de `tin` e o vértice pai de cada um.\nBordas: repetidos contam uma vez; `vs` vazio devolve vazio.\nEfeitos: recebe `vs` por cópia.",
  complexity: { time: "O(k log k) mais O(k) chamadas de lca", memory: "O(k)" },
  example: { title: "Três folhas e os LCAs entre elas", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "Árvore do exemplo",
      caption: "Escolhidos 2, 4 e 5; entram os LCAs 1 e 3. Ficam fora 0, 6 e 7.",
      diagram: {
        type: "graph",
        nodes: [
          { id: "0", label: "0", x: 2, y: 0 },
          { id: "1", label: "1", x: 1, y: 1 },
          { id: "6", label: "6", x: 3, y: 1 },
          { id: "2", label: "2", x: 0, y: 2 },
          { id: "3", label: "3", x: 2, y: 2 },
          { id: "7", label: "7", x: 3, y: 2 },
          { id: "4", label: "4", x: 1, y: 3 },
          { id: "5", label: "5", x: 3, y: 3 },
        ],
        edges: [
          { from: "0", to: "1" },
          { from: "0", to: "6" },
          { from: "6", to: "7" },
          { from: "1", to: "2", tone: "correct" },
          { from: "1", to: "3", tone: "correct" },
          { from: "3", to: "4", tone: "correct" },
          { from: "3", to: "5", tone: "correct" },
        ],
      },
    },
  ],
  pitfalls: [
    "tempo estoura → arrays de tamanho `n` zerados a cada consulta → limpe só os vértices devolvidos",
    "distâncias pequenas demais → cada aresta comprimida esconde um caminho → use a diferença de profundidade entre o vértice e o pai",
    "raiz tratada como escolhida → os LCAs entram sem estar em `vs` → marque os escolhidos à parte",
  ],
  stress: "graphs/virtual-tree.cpp",
};
