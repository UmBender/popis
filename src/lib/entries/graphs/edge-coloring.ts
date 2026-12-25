import type { LibraryDraft } from "../../model";
import code from "./edge-coloring.cpp?raw";
import example from "./edge-coloring.example.cpp?raw";

export const edgeColoring: LibraryDraft = {
  id: "edge-coloring",
  group: "graphs",
  title: "Coloração de arestas (Misra-Gries)",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "Dividir as arestas de um grafo simples em rodadas sem vértice repetido. Pelo teorema de Vizing bastam Δ ou Δ + 1 cores (Δ é o maior grau), e o algoritmo usa no máximo Δ + 1.",
  whenNot:
    "O resultado não garante o mínimo: decidir entre Δ e Δ + 1 é NP-difícil. No bipartido bastam Δ cores, mas este código pode usar uma a mais.",
  io: "Entrada: `n` e `edges` de um grafo simples.\nSaída: uma cor em `0..Δ` por aresta, na ordem de `edges`.\nBordas: sem arestas devolve vetor vazio; laços e arestas repetidas não são aceitos.\nEfeitos: nenhum.",
  complexity: { time: "O(V · E)", memory: "O(V · Δ + E)" },
  example: { title: "Triângulo com uma cauda", code: example },
  visuals: [
    {
      kind: "steps",
      title: "Uma aresta nova u-v",
      columns: ["Passo", "O que acontece"],
      rows: [
        {
          cells: [
            "Leque",
            "A partir de v, siga vizinhos de u: a aresta de cada um usa a cor livre no anterior.",
          ],
        },
        {
          cells: [
            "Caminho alternado",
            "Se a cor d, livre no fim do leque, está ocupada em u, troque c e d no caminho que sai de u.",
          ],
        },
        {
          cells: [
            "Rotação",
            "Cada aresta do leque toma a cor da seguinte e a última recebe d. u-v fica colorida.",
          ],
        },
      ],
    },
  ],
  pitfalls: [
    "cores repetidas num vértice → o grafo tem arestas paralelas → remova as repetições",
    "acesso inválido → laço na entrada → retire `u == v` antes",
    "uma cor a mais no bipartido → Misra-Gries só garante Δ + 1 → use coloração própria de bipartidos",
  ],
  verify: "https://judge.yosupo.jp/problem/bipartite_edge_coloring",
  stress: "graphs/edge-coloring.cpp",
};
