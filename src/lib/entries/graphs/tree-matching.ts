import type { LibraryDraft } from "../../model";
import code from "./tree-matching.cpp?raw";
import example from "./tree-matching.example.cpp?raw";

export const treeMatching: LibraryDraft = {
  id: "tree-matching",
  group: "graphs",
  title: "Matching máximo em árvore",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-25",
  code,
  when: "Formar o maior número de pares de vizinhos, sem repetir vértice, numa árvore ou floresta.",
  whenNot:
    "Com pesos o guloso falha e é preciso DP (vértice livre ou usado). Grafo bipartido com ciclos pede `kuhn`; em grafo qualquer, use `general-matching`.",
  io: "Entrada: lista de adjacência não dirigida de uma floresta.\nSaída: `mate[v]` é o par de `v`, ou -1 se ele ficou livre.\nBordas: grafo vazio dá vetor vazio; vértice isolado fica livre.\nEfeitos: ordena por BFS e casa das folhas para cima, sem recursão; o guloso é ótimo porque trocar o par do pai por uma folha livre nunca diminui o matching.",
  complexity: { time: "O(n)", memory: "O(n)" },
  example: { title: "Árvore de sete vértices", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "Guloso das folhas para cima",
      caption:
        "Cada folha livre casa com o pai livre. É ótimo: a folha só tem o pai, e trocar qualquer par do pai por ela não perde nada.",
      diagram: {
        type: "graph",
        nodes: [
          { id: "0", label: "0", x: 0, y: 0, note: "livre" },
          { id: "2", label: "2", x: 0, y: 2 },
          { id: "1", label: "1", x: 1, y: 1 },
          { id: "3", label: "3", x: 2, y: 1 },
          { id: "4", label: "4", x: 2, y: 0 },
          { id: "5", label: "5", x: 3, y: 1 },
          { id: "6", label: "6", x: 3, y: 2 },
        ],
        edges: [
          { from: "0", to: "1" },
          { from: "1", to: "2", tone: "correct" },
          { from: "1", to: "3" },
          { from: "3", to: "4", tone: "correct" },
          { from: "3", to: "5" },
          { from: "5", to: "6", tone: "correct" },
        ],
      },
    },
  ],
  pitfalls: [
    "par a menos → decidir o pai antes dos filhos → processe na ordem inversa da BFS",
    "resposta pior com arestas pesadas → o guloso só vale para a quantidade → use DP nas subárvores",
    "vértices de outra componente livres → BFS só a partir de 0 → comece uma em cada vértice não visitado",
  ],
  verify: "https://cses.fi/problemset/task/1130",
  stress: "graphs/tree-matching.cpp",
};
