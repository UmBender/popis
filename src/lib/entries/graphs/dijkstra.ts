import type { LibraryDraft } from "../../model";
import code from "./dijkstra.cpp?raw";
import example from "./dijkstra.example.cpp?raw";

export const dijkstra: LibraryDraft = {
  id: "dijkstra",
  group: "graphs",
  title: "Dijkstra",
  archetype: "algorithm",
  origin: "graph/dijkstra.cpp",
  author: "Gustavo Bender",
  date: "2026-12-19",
  code,
  when: "Menor caminho de uma ou várias fontes com pesos não negativos, inclusive reais.",
  whenNot: "Com peso negativo, use Bellman-Ford; com pesos só 0 e 1, BFS 0-1; sem pesos, BFS.",
  io: "Entrada: lista de adjacência `g[u] = {(v, w)}` e a fonte (ou um vetor de fontes).\nSaída: `dist[v]`, `par[v]`, `reached(v)` e `path(v)`.\nBordas: vértice inalcançável fica com `numeric_limits<T>::max()` e `path` vazio.\nEfeitos: tudo é calculado no construtor; `g` não muda.",
  complexity: { time: "O((n + m) log m)", memory: "O(n + m)" },
  example: { title: "Distâncias e caminhos a partir de 0", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "Árvore de menores caminhos a partir de 0",
      caption: "Em verde, a aresta que definiu cada distância; 4 não é alcançado.",
      diagram: {
        type: "graph",
        nodes: [
          { id: "0", label: "0", x: 0, y: 1, note: "d = 0", tone: "correct" },
          { id: "1", label: "1", x: 2.25, y: 0, note: "d = 3" },
          { id: "2", label: "2", x: 1, y: 2, note: "d = 1" },
          { id: "3", label: "3", x: 4, y: 0, note: "d = 8" },
          { id: "4", label: "4", x: 4, y: 2, note: "d = ∞", tone: "warning" },
        ],
        edges: [
          { from: "0", to: "1", directed: true, label: "4" },
          { from: "0", to: "2", directed: true, label: "1", tone: "correct" },
          { from: "2", to: "1", directed: true, label: "2", tone: "correct" },
          { from: "1", to: "3", directed: true, label: "5", tone: "correct" },
          { from: "2", to: "3", directed: true, label: "8" },
        ],
      },
    },
  ],
  pitfalls: [
    "distâncias erradas sem erro de execução → aresta de peso negativo → use Bellman-Ford",
    "tempo estourado em grafo denso → entradas velhas da fila sendo expandidas → mantenha o teste `d != dist[v]`",
    "overflow ao somar distâncias → `dist` em `int` → use `long long` como `T`",
  ],
  verify: "https://judge.yosupo.jp/problem/shortest_path",
  stress: "graphs/dijkstra.cpp",
};
