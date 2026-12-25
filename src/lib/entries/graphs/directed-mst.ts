import type { LibraryDraft } from "../../model";
import code from "./directed-mst.cpp?raw";
import example from "./directed-mst.example.cpp?raw";

export const directedMst: LibraryDraft = {
  id: "directed-mst",
  group: "graphs",
  title: "Arborescência mínima (Chu-Liu/Edmonds)",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-25",
  code,
  when: "Ligar todos os vértices a partir de uma raiz, só por arestas dirigidas, com o menor custo total.",
  whenNot:
    "Grafo não dirigido pede Kruskal; se só importam as distâncias desde a raiz, use `dijkstra`.",
  io: "Entrada: `n`, a raiz `r` e arestas `(de, para, peso)`, com peso negativo permitido.\nSaída: `(custo, pais)`, com `-1` na raiz; vazio se `r` não alcança todos.\nBordas: laços, paralelas e arestas que entram em `r` não mudam o resultado.\nEfeitos: não altera as arestas.",
  complexity: { time: "O(E log V)", memory: "O(V + E)" },
  example: { title: "Um ciclo barato que precisa ser quebrado", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "Arborescência do exemplo, com raiz 0",
      caption:
        "1 e 2 são a entrada mais barata um do outro; contraídos, entra 0→1 e o ciclo perde 2→1.",
      diagram: {
        type: "graph",
        nodes: [
          { id: "0", label: "0", x: 0, y: 1, tone: "correct" },
          { id: "1", label: "1", x: 2, y: 0 },
          { id: "2", label: "2", x: 2, y: 2 },
          { id: "3", label: "3", x: 4, y: 0 },
        ],
        edges: [
          { from: "0", to: "1", directed: true, label: "8", tone: "correct" },
          { from: "0", to: "2", directed: true, label: "10" },
          { from: "1", to: "2", directed: true, label: "2", tone: "correct" },
          { from: "2", to: "1", directed: true, label: "1", tone: "warning" },
          { from: "1", to: "3", directed: true, label: "4", tone: "correct" },
          { from: "3", to: "0", directed: true, label: "-5" },
        ],
      },
    },
  ],
  pitfalls: [
    "custo menor que o real → pegar a entrada mais barata de cada vértice forma ciclo → é preciso contrair o ciclo e descontar o peso escolhido",
    "custo certo mas pais em ciclo → é preciso desfazer as contrações da última para a primeira → use união sem compressão de caminho",
    "vazio inesperado → algum vértice não é alcançado a partir de `r` → ligue uma raiz extra a todos com peso enorme",
    "peso negativo não precisa de tratamento → toda arborescência tem uma entrada por vértice → não some constante aos pesos",
  ],
  stress: "graphs/directed-mst.cpp",
};
