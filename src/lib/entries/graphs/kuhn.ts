import type { LibraryDraft } from "../../model";
import code from "./kuhn.cpp?raw";
import example from "./kuhn.example.cpp?raw";

export const kuhn: LibraryDraft = {
  id: "kuhn",
  group: "graphs",
  title: "Matching bipartido (Kuhn)",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "Matching bipartido máximo com o código mais curto de digitar: caminhos aumentantes por DFS, depois de um emparelhamento guloso.",
  whenNot:
    "Com mais de 1e4 vértices, use `hopcroft-karp`; o grafo precisa ser bipartido (senão, `general-matching`).",
  io: "Entrada: `g[u]`, os vizinhos à direita (`0..m-1`) do vértice `u` da esquerda, e `m`.\nSaída: o tamanho do matching e `match[v]`, o par à esquerda de cada vértice da direita.\nBordas: vértice da direita livre tem -1; lados vazios dão tamanho 0.\nEfeitos: nenhum; `g` não muda.",
  complexity: { time: "O(V · E)", memory: "O(V)" },
  example: { title: "Três vértices de cada lado", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "Caminho aumentante",
      caption:
        "O guloso casa L0 com R0 e L2 com R1. O caminho L1 → R0 → L0 → R1 → L2 → R2 troca os pares e chega a 3.",
      diagram: {
        type: "graph",
        nodes: [
          { id: "L0", label: "L0", x: 0, y: 0 },
          { id: "L1", label: "L1", x: 0, y: 1 },
          { id: "L2", label: "L2", x: 0, y: 2 },
          { id: "R0", label: "R0", x: 2, y: 0 },
          { id: "R1", label: "R1", x: 2, y: 1 },
          { id: "R2", label: "R2", x: 2, y: 2 },
        ],
        edges: [
          { from: "L0", to: "R0" },
          { from: "L0", to: "R1", tone: "correct" },
          { from: "L1", to: "R0", tone: "correct" },
          { from: "L2", to: "R1" },
          { from: "L2", to: "R2", tone: "correct" },
        ],
      },
    },
  ],
  pitfalls: [
    "lento demais → DFS a partir de um matching vazio → faça primeiro o passo guloso",
    "tempo estourado → grafo com mais de 1e4 vértices → use `hopcroft-karp`",
    "resposta menor que a certa → vetor de visitados não renovado a cada raiz → marque com o número da raiz",
    "índice fora do intervalo → a direita é numerada de 0 a `m - 1` → não some o tamanho da esquerda",
  ],
  verify: "https://judge.yosupo.jp/problem/bipartite_matching",
  stress: "graphs/kuhn.cpp",
};
