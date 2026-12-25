import type { LibraryDraft } from "../../model";
import code from "./edmonds-karp.cpp?raw";
import example from "./edmonds-karp.example.cpp?raw";

export const edmondsKarp: LibraryDraft = {
  id: "edmonds-karp",
  group: "graphs",
  title: "Edmonds-Karp (fluxo máximo)",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "Fluxo máximo ou corte mínimo em grafo pequeno, quando vale o código mais simples de lembrar.",
  whenNot: "Para grafo grande, use `dinic`: ele aproveita cada BFS para vários caminhos.",
  io: "Entrada: `n`, arestas `addEdge(u, v, cap)`, a fonte `s`, o sorvedouro `t` e um limite opcional.\nSaída: `flow(s, t, limit)` devolve o fluxo acrescentado; `flowOn(id)` e `minCut()`.\nBordas: requer `s != t` e capacidades não negativas.\nEfeitos: muda as capacidades residuais; nova chamada continua do fluxo atual.\nPor que termina: cada BFS acha o caminho com menos arestas, a distância até um vértice nunca diminui, e assim há O(V · E) aumentos.",
  complexity: { time: "O(V · E²)", memory: "O(V + E)" },
  example: { title: "Fluxo, fluxo por aresta e corte", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "Fluxo/capacidade depois de flow(0, 3)",
      caption:
        "Cada aumento segue um caminho mais curto no residual. O corte que sai da fonte vale 5.",
      diagram: {
        type: "graph",
        nodes: [
          { id: "0", label: "0", x: 0, y: 1, note: "fonte", tone: "correct" },
          { id: "1", label: "1", x: 2, y: 0 },
          { id: "2", label: "2", x: 2, y: 2 },
          { id: "3", label: "3", x: 4, y: 1, note: "sorvedouro" },
        ],
        edges: [
          { from: "0", to: "1", label: "3/3", directed: true, tone: "warning" },
          { from: "0", to: "2", label: "2/2", directed: true, tone: "warning" },
          { from: "1", to: "2", label: "1/5", directed: true },
          { from: "1", to: "3", label: "2/2", directed: true },
          { from: "2", to: "3", label: "3/3", directed: true },
        ],
      },
    },
  ],
  pitfalls: [
    "número de aumentos proporcional à capacidade → caminho achado por DFS → use BFS",
    "fluxo menor que o máximo → faltou a aresta reversa no residual → guarde as arestas em pares e use `id ^ 1`",
    "fluxo menor que o esperado em grafo não dirigido → `addEdge` é dirigida → adicione os dois sentidos",
  ],
  stress: "graphs/edmonds-karp.cpp",
};
