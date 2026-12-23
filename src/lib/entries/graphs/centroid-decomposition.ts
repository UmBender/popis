import type { LibraryDraft } from "../../model";
import code from "./centroid-decomposition.cpp?raw";
import example from "./centroid-decomposition.example.cpp?raw";

export const centroidDecomposition: LibraryDraft = {
  id: "centroid-decomposition",
  group: "graphs",
  title: "Decomposição por centroide",
  archetype: "structure",
  origin: "tree/centroid-decomp.cpp",
  author: "Gustavo Bender",
  date: "2026-12-23",
  code,
  when: "Contar ou minimizar sobre todos os caminhos de uma árvore fixa, ou marcar vértices e perguntar pelo mais próximo.",
  whenNot: "Se a consulta é em um caminho dado, com atualização, use HLD.",
  io: "Entrada: lista de adjacência não dirigida de uma floresta.\nSaída: `par[v]` e `level[v]` na árvore de centroides e `order` de cima para baixo.\nBordas: a raiz de cada componente tem `par = -1` e `level = 0`.\nEfeitos: calculado no construtor, sem recursão; `g` não muda.",
  complexity: { time: "O(n log n)", memory: "O(n)" },
  example: { title: "Árvore de centroides de um caminho", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "Centroides do caminho 0-1-2-3-4",
      caption: "A altura é O(log n): cada componente tem no máximo metade dos vértices do de cima.",
      diagram: {
        type: "tree",
        nodes: [
          { id: "2", label: "2", tone: "correct" },
          { id: "1", label: "1", parent: "2" },
          { id: "3", label: "3", parent: "2" },
          { id: "0", label: "0", parent: "1" },
          { id: "4", label: "4", parent: "3" },
        ],
      },
    },
  ],
  pitfalls: [
    "distância errada entre `v` e o centroide → a árvore de centroides não guarda arestas de `g` → calcule as distâncias em `g`, dentro da componente de cada centroide",
    "pares contados duas vezes → dois vértices da mesma subárvore filha se encontram de novo abaixo → desconte a contribuição de cada filho",
    "tempo quadrático → percorrer todos os vértices por centroide → visite só a componente dele",
  ],
  verify: "https://atcoder.jp/contests/abc291/tasks/abc291_h",
  stress: "graphs/centroid-decomposition.cpp",
};
