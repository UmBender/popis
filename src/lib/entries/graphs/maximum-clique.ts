import type { LibraryDraft } from "../../model";
import code from "./maximum-clique.cpp?raw";
import example from "./maximum-clique.example.cpp?raw";

export const maximumClique: LibraryDraft = {
  id: "maximum-clique",
  group: "graphs",
  title: "Clique máxima",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-25",
  code,
  when: "O maior grupo de vértices todos ligados entre si, ou o maior sem nenhuma aresta, em grafo geral pequeno.",
  whenNot:
    "É exponencial: o tamanho prático é de cerca de 150 vértices, menos em grafos densos. No bipartido, o conjunto independente máximo sai do `hopcroft-karp` (teorema de König) em tempo polinomial.",
  io: "Entrada: `g` como vetor de `bitset<N>`, simétrico e sem laços, com `g.size() <= N`.\nSaída: os vértices de uma clique máxima (ou conjunto independente máximo), em ordem crescente.\nBordas: sem vértices, devolve vazio; havendo empate, devolve um deles.\nEfeitos: nenhum; `g` não muda.",
  complexity: {
    time: "exponencial, com corte por coloração",
    memory: "O(n²) bits por nível da recursão",
  },
  example: { title: "Clique e conjunto independente", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "Clique máxima {0, 1, 2, 3}",
      caption: "Cada cor entra no máximo uma vez: com k cores, a clique tem até k vértices.",
      diagram: {
        type: "graph",
        nodes: [
          { id: "0", label: "0", x: 0, y: 0, tone: "correct" },
          { id: "1", label: "1", x: 1, y: 0, tone: "correct" },
          { id: "2", label: "2", x: 0, y: 1, tone: "correct" },
          { id: "3", label: "3", x: 1, y: 1, tone: "correct" },
          { id: "4", label: "4", x: 2, y: 1 },
          { id: "5", label: "5", x: 3, y: 1 },
        ],
        edges: [
          { from: "0", to: "1", tone: "correct" },
          { from: "0", to: "2", tone: "correct" },
          { from: "1", to: "2", tone: "correct" },
          { from: "1", to: "3", tone: "correct" },
          { from: "2", to: "3", tone: "correct" },
          { from: "0", to: "3", tone: "correct" },
          { from: "3", to: "4" },
          { from: "4", to: "5" },
        ],
      },
    },
  ],
  pitfalls: [
    "estouro do `bitset` → `N` menor que o número de vértices → escolha `N` pelo limite do enunciado",
    "tempo estourado → grafo grande ou quase completo → procure estrutura (bipartido, intervalos) antes de buscar",
    "complementar com laços → negar o `bitset` inteiro liga o vértice a si mesmo → zere a diagonal, como `maximumIndependentSet`",
  ],
  verify: "https://judge.yosupo.jp/problem/maximum_independent_set",
  stress: "graphs/maximum-clique.cpp",
};
