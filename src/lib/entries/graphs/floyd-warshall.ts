import type { LibraryDraft } from "../../model";
import code from "./floyd-warshall.cpp?raw";
import example from "./floyd-warshall.example.cpp?raw";

export const floydWarshall: LibraryDraft = {
  id: "floyd-warshall",
  group: "graphs",
  title: "Floyd-Warshall",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "Distância entre todos os pares com `n` de até algumas centenas, inclusive com arestas negativas.",
  whenNot:
    "Com uma só origem, use `dijkstra` (pesos não negativos) ou `bellman-ford` (pesos negativos).",
  io: "Entrada: a matriz `d` n × n em `long long`, com o menor peso de `u` a `v` ou `FW_INF`; a diagonal guarda os laços. Requer `n · |peso| ≤ 10¹⁸`.\nSaída: `dist` (`FW_INF` inalcançável, `FW_NEG_INF` sem mínimo), `next` e `path(u, v)`.\nBordas: a diagonal vale `min(0, laço)`; `path(u, u)` é `{u}`; `path` é vazio se a distância não é finita.\nEfeitos: recebe `d` por cópia.",
  complexity: { time: "O(n³); path em O(tamanho do caminho)", memory: "O(n²)" },
  example: { title: "Aresta negativa e um ciclo negativo", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "Grafo do exemplo",
      caption:
        "O caminho 0 → 2 → 1 custa -1. O ciclo 3 → 4 → 5 → 3 soma -3: quem passa por ele não tem mínimo.",
      diagram: {
        type: "graph",
        nodes: [
          { id: "0", label: "0", x: 0, y: 1 },
          { id: "1", label: "1", x: 1, y: 0 },
          { id: "2", label: "2", x: 1, y: 2 },
          { id: "3", label: "3", x: 2, y: 0 },
          { id: "4", label: "4", x: 3, y: 1 },
          { id: "5", label: "5", x: 2, y: 2 },
        ],
        edges: [
          { from: "0", to: "1", label: "4", directed: true },
          { from: "0", to: "2", label: "1", tone: "correct", directed: true },
          { from: "2", to: "1", label: "-2", tone: "correct", directed: true },
          { from: "1", to: "3", label: "3", directed: true },
          { from: "3", to: "4", label: "2", directed: true },
          { from: "4", to: "5", label: "-4", directed: true },
          { from: "5", to: "3", label: "-1", directed: true },
        ],
      },
    },
  ],
  pitfalls: [
    "distâncias grandes demais → a ordem dos laços está errada → o intermediário `k` é o laço de fora",
    "`dist[u][u]` maior que zero → a diagonal ficou em `FW_INF` ou com o laço → ela começa em `min(0, laço)`",
    "par com número muito negativo em vez de sem mínimo → o ciclo negativo não foi propagado → marque todo par que passa por um `k` com `dist[k][k] < 0`",
  ],
  stress: "graphs/floyd-warshall.cpp",
};
