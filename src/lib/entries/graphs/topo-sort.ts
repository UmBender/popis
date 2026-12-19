import type { LibraryDraft } from "../../model";
import code from "./topo-sort.cpp?raw";
import example from "./topo-sort.example.cpp?raw";

export const topoSort: LibraryDraft = {
  id: "topo-sort",
  group: "graphs",
  title: "Ordenação topológica",
  archetype: "algorithm",
  origin: "graph/topo-sort.cpp",
  author: "Gustavo Bender",
  date: "2026-12-19",
  code,
  when: "Ordenar dependências, fazer DP num DAG ou detectar ciclo num grafo dirigido.",
  whenNot:
    "Em grafo com ciclos, condense antes com SCC; para saber quais vértices formam o ciclo, use SCC ou DFS.",
  io: "Entrada: lista de adjacência dirigida e `smallest` para a menor ordem lexicográfica.\nSaída: os vértices em ordem topológica.\nBordas: se há ciclo, a ordem sai com menos de `n` vértices.\nEfeitos: não muda `g`.",
  complexity: { time: "O(n + m), ou O((n + m) log n) para a menor ordem", memory: "O(n)" },
  example: { title: "Menor ordem e detecção de ciclo", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "Kahn: sai quem não tem mais aresta de entrada",
      caption: "A nota é a posição na menor ordem lexicográfica.",
      diagram: {
        type: "graph",
        nodes: [
          { id: "4", label: "4", x: 0, y: 0, note: "2º", tone: "correct" },
          { id: "2", label: "2", x: 0, y: 2, note: "1º", tone: "correct" },
          { id: "0", label: "0", x: 2, y: 0, note: "3º" },
          { id: "1", label: "1", x: 2, y: 1, note: "4º" },
          { id: "3", label: "3", x: 4, y: 0, note: "5º" },
        ],
        edges: [
          { from: "4", to: "0", directed: true },
          { from: "4", to: "1", directed: true },
          { from: "2", to: "1", directed: true },
          { from: "0", to: "3", directed: true },
          { from: "1", to: "3", directed: true },
        ],
      },
    },
  ],
  pitfalls: [
    "ordem incompleta usada como resposta → o grafo tem ciclo → compare `order.size()` com `n`",
    "ordem válida mas diferente da esperada → o problema pede a menor → passe `smallest = true`",
  ],
  verify: "https://cses.fi/problemset/task/1679",
  stress: "graphs/topo-sort.cpp",
};
