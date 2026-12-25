import type { LibraryDraft } from "../../model";
import code from "./general-matching.cpp?raw";
import example from "./general-matching.example.cpp?raw";

export const generalMatching: LibraryDraft = {
  id: "general-matching",
  group: "graphs",
  title: "Matching em grafo geral (blossom)",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "Maior emparelhamento num grafo qualquer, com os pares: formar duplas quando há ciclos ímpares. A busca faz a contração de cada ciclo ímpar num só vértice.",
  whenNot: "Grafo bipartido não precisa disto: use `kuhn` ou `hopcroft-karp`.",
  io: "Entrada: `g`, listas de adjacência não dirigidas (cada aresta nas duas listas).\nSaída: `mate[v]`, o par de cada vértice, ou -1 se livre.\nBordas: laços são ignorados; arestas repetidas não mudam o tamanho.\nEfeitos: nenhum; `g` não muda.",
  complexity: { time: "O(V³)", memory: "O(V + E)" },
  example: { title: "Triângulo com duas caudas", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "Ciclo ímpar",
      caption:
        "O ciclo 2-3-4 é contraído num vértice: assim qualquer vértice dele pode continuar um caminho aumentante. As arestas destacadas são o matching de tamanho 3.",
      diagram: {
        type: "graph",
        nodes: [
          { id: "0", label: "0", x: 0, y: 1 },
          { id: "1", label: "1", x: 1, y: 1 },
          { id: "2", label: "2", x: 2, y: 1 },
          { id: "3", label: "3", x: 3, y: 0 },
          { id: "4", label: "4", x: 3, y: 2 },
          { id: "5", label: "5", x: 4, y: 2 },
        ],
        edges: [
          { from: "0", to: "1", tone: "correct" },
          { from: "1", to: "2" },
          { from: "2", to: "3", tone: "correct" },
          { from: "3", to: "4" },
          { from: "4", to: "2" },
          { from: "4", to: "5", tone: "correct" },
        ],
      },
    },
  ],
  pitfalls: [
    "par só de um lado → aresta posta numa lista só → insira `u` em `g[v]` e `v` em `g[u]`",
    "matching menor que o máximo → DFS de bipartido em grafo com ciclo ímpar → use o blossom",
    "tamanho em dobro → contou `mate[v] != -1` por vértice → divida por 2",
  ],
  verify: "https://judge.yosupo.jp/problem/general_matching",
  stress: "graphs/general-matching.cpp",
};
