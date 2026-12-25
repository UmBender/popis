import type { LibraryDraft } from "../../model";
import code from "./maximal-cliques.cpp?raw";
import example from "./maximal-cliques.example.cpp?raw";

export const maximalCliques: LibraryDraft = {
  id: "maximal-cliques",
  group: "graphs",
  title: "Cliques maximais",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-25",
  code,
  when: "Enumerar ou avaliar todas as cliques que não podem crescer: grupos mutuamente compatíveis em grafos pequenos.",
  whenNot:
    "Uma clique maximal não é a máxima. O número de cliques explode (até 3^(n/3)); para só a maior, use `maximum-clique`.",
  io: "Entrada: `g` como vetor de `bitset<N>`, simétrico e sem laços, com `g.size() <= N`, e a função `f`.\nSaída: `f` recebe os vértices de cada clique maximal, uma vez cada.\nBordas: sem vértices não há chamada; um vértice isolado é uma clique.\nEfeitos: o vetor passado a `f` é reaproveitado; copie se for guardar.",
  complexity: { time: "O(3^(n/3)) nós de busca", memory: "O(n²) bits na recursão" },
  example: { title: "Cliques de um grafo com duas pontes", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "Três cliques maximais",
      caption: "{0, 1, 2}, {2, 3} e {3, 4}: só a primeira é máxima.",
      diagram: {
        type: "graph",
        nodes: [
          { id: "0", label: "0", x: 0, y: 0, tone: "correct" },
          { id: "1", label: "1", x: 0, y: 2, tone: "correct" },
          { id: "2", label: "2", x: 1, y: 1, tone: "correct" },
          { id: "3", label: "3", x: 2, y: 1 },
          { id: "4", label: "4", x: 3, y: 1 },
        ],
        edges: [
          { from: "0", to: "1", tone: "correct" },
          { from: "0", to: "2", tone: "correct" },
          { from: "1", to: "2", tone: "correct" },
          { from: "2", to: "3" },
          { from: "3", to: "4" },
        ],
      },
    },
  ],
  pitfalls: [
    "cliques repetidas → o vértice já tentado não passou para `x` → depois da chamada, tire de `p` e ponha em `x`",
    "busca muito lenta em grafo denso → ramificar sem pivô → ramifique só nos não vizinhos do pivô",
    "resultado sem sentido → laço ou aresta em um só sentido → monte `g` simétrico e com a diagonal zerada",
  ],
  verify: "https://open.kattis.com/problems/maxclique",
  stress: "graphs/maximal-cliques.cpp",
};
