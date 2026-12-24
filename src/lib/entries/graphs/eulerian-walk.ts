import type { LibraryDraft } from "../../model";
import code from "./eulerian-walk.cpp?raw";
import example from "./eulerian-walk.example.cpp?raw";

export const eulerianWalk: LibraryDraft = {
  id: "eulerian-walk",
  group: "graphs",
  title: "Caminho euleriano",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "Passar por cada aresta exatamente uma vez: desenhar sem levantar o lápis, sequência de De Bruijn, encadear peças.",
  whenNot: "Passar por cada vértice uma vez é caminho hamiltoniano: use DP sobre máscaras.",
  io: "Entrada: `n`, arestas `(u, v)`, se são dirigidas e o vértice inicial `start`.\nSaída: os índices das arestas na ordem do passeio, fechado ou aberto.\nBordas: sem passeio a partir de `start`, devolve vazio; sem arestas, também.\nEfeitos: não altera as arestas.",
  complexity: { time: "O(V + E)", memory: "O(V + E)" },
  example: { title: "Dois triângulos com um vértice comum", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "Grafo do exemplo",
      caption:
        "Todo grau é par, então há um passeio fechado a partir de 0. O vértice 5 não atrapalha.",
      diagram: {
        type: "graph",
        nodes: [
          { id: "0", label: "0", x: 0, y: 0 },
          { id: "1", label: "1", x: 0, y: 2 },
          { id: "2", label: "2", x: 1, y: 1 },
          { id: "3", label: "3", x: 2, y: 0 },
          { id: "4", label: "4", x: 2, y: 2 },
          { id: "5", label: "5", x: 3, y: 1 },
        ],
        edges: [
          { from: "0", to: "1" },
          { from: "1", to: "2" },
          { from: "2", to: "0" },
          { from: "2", to: "3" },
          { from: "3", to: "4" },
          { from: "4", to: "2" },
        ],
      },
    },
  ],
  pitfalls: [
    "vazio sem motivo aparente → `start` errado → não dirigido: comece num vértice de grau ímpar, se houver (no máximo 2); dirigido: no de saída - entrada = 1; senão, em qualquer um com aresta",
    "graus certos e mesmo assim vazio → as arestas estão em mais de um componente → confira a conexidade das arestas; vértice isolado não atrapalha",
    "vazio tratado como erro → grafo sem arestas também devolve vazio → teste `edges.empty()` à parte",
  ],
  verify: "https://judge.yosupo.jp/problem/eulerian_trail_undirected",
  stress: "graphs/eulerian-walk.cpp",
};
