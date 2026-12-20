import type { LibraryDraft } from "../../model";
import code from "./bfs01.cpp?raw";
import example from "./bfs01.example.cpp?raw";

export const bfs01: LibraryDraft = {
  id: "bfs01",
  group: "graphs",
  title: "BFS 0-1",
  archetype: "algorithm",
  origin: "graph/bfs01.cpp",
  author: "Gustavo Bender",
  date: "2026-12-19",
  code,
  when: "Menor caminho quando todo peso é 0 ou 1: inverter arestas, quebrar paredes, trocar de estado de graça.",
  whenNot: "Com outros pesos, use Dijkstra; sem peso nenhum, uma BFS simples basta.",
  io: "Entrada: lista de adjacência `g[u] = {(v, w)}` com `w` em {0, 1} e a fonte (ou um vetor de fontes).\nSaída: `dist[v]`, `par[v]`, `reached(v)` e `path(v)`.\nBordas: vértice inalcançável fica com `numeric_limits<T>::max()` e `path` vazio.\nEfeitos: tudo é calculado no construtor; `g` não muda.",
  complexity: { time: "O(n + m)", memory: "O(n + m)" },
  example: { title: "Arestas grátis passam na frente", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "Peso 0 entra na frente do deque, peso 1 atrás",
      caption: "As arestas em verde custam 0: 2 e 1 saem do deque antes de 3.",
      diagram: {
        type: "graph",
        nodes: [
          { id: "0", label: "0", x: 0, y: 1, note: "d = 0" },
          { id: "1", label: "1", x: 2.25, y: 0, note: "d = 0" },
          { id: "2", label: "2", x: 1, y: 2, note: "d = 0" },
          { id: "3", label: "3", x: 4, y: 1, note: "d = 1" },
        ],
        edges: [
          { from: "0", to: "1", directed: true, label: "1" },
          { from: "0", to: "2", directed: true, label: "0", tone: "correct" },
          { from: "2", to: "1", directed: true, label: "0", tone: "correct" },
          { from: "1", to: "3", directed: true, label: "1" },
          { from: "2", to: "3", directed: true, label: "1" },
        ],
      },
    },
  ],
  pitfalls: [
    "distâncias erradas → peso diferente de 0 e 1 → use Dijkstra",
    "resposta maior que a mínima → vértice marcado como visitado na primeira inserção → relaxe sempre que a distância diminuir",
  ],
  stress: "graphs/bfs01.cpp",
};
