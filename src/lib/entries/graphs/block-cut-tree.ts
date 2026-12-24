import type { LibraryDraft } from "../../model";
import code from "./block-cut-tree.cpp?raw";
import example from "./block-cut-tree.example.cpp?raw";

export const blockCutTree: LibraryDraft = {
  id: "block-cut-tree",
  group: "graphs",
  title: "Árvore bloco-corte",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "Perguntas sobre remover um vértice: o que separa `u` de `v`, quais vértices todo caminho entre eles usa.",
  whenNot: "Se o que se remove é uma aresta, use `bridges`: vértice de corte não é ponte.",
  io: "Entrada: lista de adjacência de um grafo simples não direcionado, conexo ou não.\nSaída: `cut`, `blocks`, a floresta `tree` e `id` (o nó de cada vértice).\nBordas: vértice isolado forma um bloco sozinho; aresta solta é um bloco de 2.\nEfeitos: não altera o grafo.",
  complexity: { time: "O(V + E)", memory: "O(V + E)" },
  example: { title: "Dois triângulos ligados e um vértice isolado", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "Grafo do exemplo",
      caption: "Os blocos são 0-1-2, 2-3, 3-4-5 e o 6 sozinho; 2 e 3 são as articulações.",
      diagram: {
        type: "graph",
        nodes: [
          { id: "0", label: "0", x: 0, y: 0 },
          { id: "1", label: "1", x: 0, y: 2 },
          { id: "2", label: "2", x: 1, y: 1 },
          { id: "3", label: "3", x: 2, y: 1 },
          { id: "4", label: "4", x: 3, y: 0 },
          { id: "5", label: "5", x: 3, y: 2 },
          { id: "6", label: "6", x: 2, y: 2 },
        ],
        edges: [
          { from: "0", to: "1" },
          { from: "1", to: "2" },
          { from: "2", to: "0" },
          { from: "2", to: "3", tone: "correct" },
          { from: "3", to: "4" },
          { from: "4", to: "5" },
          { from: "5", to: "3" },
        ],
      },
    },
  ],
  pitfalls: [
    "resposta errada com arestas paralelas ou laços → o pai é pulado pelo vértice → remova repetidas e laços antes",
    "articulação contada como um bloco só → `id[v]` de articulação é um nó próprio, depois dos blocos → os blocos dela são `tree[id[v]]`",
    "bloco de 2 vértices esquecido → toda ponte é um bloco, e vértice isolado também → não filtre os blocos por tamanho",
  ],
  verify: "https://judge.yosupo.jp/problem/biconnected_components",
  stress: "graphs/block-cut-tree.cpp",
};
