import type { LibraryDraft } from "../../model";
import code from "./bellman-ford.cpp?raw";
import example from "./bellman-ford.example.cpp?raw";

export const bellmanFord: LibraryDraft = {
  id: "bellman-ford",
  group: "graphs",
  title: "Bellman-Ford",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "Menor caminho de uma origem com peso negativo, ou para saber o que um ciclo negativo alcança.",
  whenNot: "Sem peso negativo, use `dijkstra`; em DAG, basta relaxar em ordem topológica.",
  io: "Entrada: `n`, arestas dirigidas `{u, v, peso}` e a origem `s`.\nSaída: `dist` e `par` (vértice anterior; `-1` na origem e nos inalcançáveis, sem garantia em ciclo negativo).\nBordas: `LLONG_MAX` é inalcançável; `LLONG_MIN`, alcançado por ciclo negativo.\nEfeitos: não altera as arestas.",
  complexity: { time: "O(V E)", memory: "O(V)" },
  example: { title: "Um ciclo negativo alcançável", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "Grafo do exemplo",
      caption:
        "O ciclo 3-4 soma -2: os dois ficam sem menor distância. O vértice 5 é inalcançável.",
      diagram: {
        type: "graph",
        nodes: [
          { id: "0", label: "0", x: 0, y: 1 },
          { id: "1", label: "1", x: 1, y: 0 },
          { id: "2", label: "2", x: 1, y: 2 },
          { id: "3", label: "3", x: 2, y: 0 },
          { id: "4", label: "4", x: 3, y: 1 },
          { id: "5", label: "5", x: 3, y: 2 },
        ],
        edges: [
          { from: "0", to: "1", label: "4", directed: true },
          { from: "0", to: "2", label: "5", directed: true, tone: "correct" },
          { from: "2", to: "1", label: "-3", directed: true, tone: "correct" },
          { from: "1", to: "3", label: "2", directed: true },
          { from: "3", to: "4", label: "-1", directed: true },
          { from: "4", to: "3", label: "-1", directed: true },
        ],
      },
    },
  ],
  pitfalls: [
    "resposta infinita à toa → ciclo negativo fora do alcance de `s` não muda nada → olhe só o `dist` do destino: ele só é `LLONG_MIN` se o ciclo é alcançável e chega nele",
    "distância absurda → somar peso a `LLONG_MAX` ou `LLONG_MIN` → teste os dois valores antes de usar `dist`",
    "laço ao reconstruir o caminho → `par` de vértice em ciclo negativo não leva à origem → só siga `par` quando `dist` é finita",
  ],
  stress: "graphs/bellman-ford.cpp",
};
