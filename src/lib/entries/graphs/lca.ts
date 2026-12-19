import type { LibraryDraft } from "../../model";
import code from "./lca.cpp?raw";
import example from "./lca.example.cpp?raw";

export const lca: LibraryDraft = {
  id: "lca",
  group: "graphs",
  title: "LCA em O(1)",
  archetype: "structure",
  origin: "tree/lca.cpp",
  author: "Gustavo Bender",
  date: "2026-12-19",
  code,
  when: "Muitas consultas de ancestral comum, distância ou ancestralidade numa árvore que não muda.",
  whenNot:
    "Para subir k níveis, use binary lifting; para somar ou atualizar valores num caminho, use HLD.",
  io: "Entrada: lista de adjacência não dirigida de uma árvore e a raiz (0 por padrão).\nSaída: `lca(u, v)`, `dist(u, v)`, `isAncestor(a, v)`, `par`, `depth`, `tin`, `tout`.\nBordas: um vértice é ancestral de si mesmo; o grafo tem de ser conexo e sem ciclos.\nEfeitos: pré-processa no construtor; as consultas não mudam nada.",
  complexity: { time: "O(n log n) para montar, O(1) por consulta", memory: "O(n log n)" },
  example: { title: "LCA, distância e ancestralidade", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "Ordem de DFS da árvore do exemplo",
      caption:
        "Com tin[u] < tin[v], o LCA é o pai do vértice mais raso nas posições (tin[u], tin[v]].",
      diagram: {
        type: "tree",
        nodes: [
          { id: "0", label: "0" },
          { id: "1", label: "1", parent: "0" },
          { id: "2", label: "2", parent: "0" },
          { id: "3", label: "3", parent: "1" },
          { id: "4", label: "4", parent: "1" },
          { id: "5", label: "5", parent: "2" },
          { id: "6", label: "6", parent: "4" },
        ],
      },
    },
  ],
  pitfalls: [
    "laço sem fim ou memória estourada → o grafo tem ciclo → passe só árvores",
    "respostas erradas em alguns vértices → floresta com mais de uma componente → ligue as raízes a um vértice extra",
    "distância diferente da esperada com pesos → `dist` conta arestas → acumule a soma desde a raiz por vértice",
  ],
  verify: "https://judge.yosupo.jp/problem/lca",
  stress: "graphs/lca.cpp",
};
