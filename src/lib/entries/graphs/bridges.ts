import type { LibraryDraft } from "../../model";
import code from "./bridges.cpp?raw";
import example from "./bridges.example.cpp?raw";

export const bridges: LibraryDraft = {
  id: "bridges",
  group: "graphs",
  title: "Pontes e componentes 2-aresta-conexas",
  archetype: "algorithm",
  origin: "graph/bridges.cpp",
  author: "Gustavo Bender",
  date: "2026-12-23",
  code,
  when: "Achar arestas cuja remoção desconecta um grafo não dirigido, ou condensá-lo na árvore de pontes.",
  whenNot:
    "Em grafo dirigido, use SCC; para vértices de articulação, use a árvore de blocos e cortes.",
  io: "Entrada: `n` e lista de arestas não dirigidas.\nSaída: `isBridge[e]`, `bridges()`, `count`, `comp[v]` e `tree()`.\nBordas: arestas paralelas não são ponte; laços são aceitos.\nEfeitos: calculado no construtor, sem recursão.",
  complexity: { time: "O(n + m)", memory: "O(n + m)" },
  example: { title: "Pontes com aresta paralela", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "Um triângulo, um par de arestas paralelas e duas pontes",
      caption: "As arestas destacadas são pontes; a nota é a componente de cada vértice.",
      diagram: {
        type: "graph",
        nodes: [
          { id: "0", label: "0", x: 0, y: 0, note: "a" },
          { id: "1", label: "1", x: 0, y: 2, note: "a" },
          { id: "2", label: "2", x: 1, y: 1, note: "a" },
          { id: "3", label: "3", x: 2, y: 1, note: "b" },
          { id: "4", label: "4", x: 3, y: 1, note: "b" },
          { id: "5", label: "5", x: 4, y: 1, note: "c" },
        ],
        edges: [
          { from: "0", to: "1" },
          { from: "1", to: "2" },
          { from: "2", to: "0" },
          { from: "2", to: "3", tone: "warning" },
          { from: "3", to: "4", label: "x2" },
          { from: "4", to: "5", tone: "warning" },
        ],
      },
    },
  ],
  pitfalls: [
    "aresta dupla marcada como ponte → ignorar o pai pelo vértice → ignore pelo id da aresta",
    "índices errados em `bridges()` → ele devolve ids de aresta, não vértices → consulte a lista de entrada",
    "resultado sem sentido em grafo dirigido → o low-link aqui trata as arestas como não dirigidas → use SCC",
  ],
  verify: "https://judge.yosupo.jp/problem/two_edge_connected_components",
  stress: "graphs/bridges.cpp",
};
