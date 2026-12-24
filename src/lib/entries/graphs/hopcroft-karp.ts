import type { LibraryDraft } from "../../model";
import code from "./hopcroft-karp.cpp?raw";
import example from "./hopcroft-karp.example.cpp?raw";

export const hopcroftKarp: LibraryDraft = {
  id: "hopcroft-karp",
  group: "graphs",
  title: "Matching bipartido (Hopcroft-Karp)",
  archetype: "algorithm",
  origin: "graph/hopcroft-karp.cpp",
  author: "Gustavo Bender",
  date: "2026-12-23",
  code,
  when: "Maior emparelhamento, cobertura mínima de vértices ou conjunto independente máximo em grafo bipartido.",
  whenNot: "O grafo precisa ser bipartido; com custos nas arestas, use fluxo de custo mínimo.",
  io: "Entrada: tamanhos `nl`, `nr` e arestas da esquerda para a direita.\nSaída: `maxMatching()`, `matchL`, `matchR` e `vertexCover()`.\nBordas: vértice livre tem -1; `vertexCover` só vale depois de `maxMatching`.\nEfeitos: `maxMatching` preenche `matchL` e `matchR`.",
  complexity: { time: "O(E √V)", memory: "O(V + E)" },
  example: { title: "Emparelhamento e cobertura mínima", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "Emparelhamento máximo do exemplo",
      caption: "As arestas destacadas formam o emparelhamento: tamanho 2.",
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
          { from: "L2", to: "R0" },
        ],
      },
    },
  ],
  pitfalls: [
    "cobertura vazia ou errada → chamada antes do emparelhamento → chame `maxMatching` primeiro",
    "resultado sem sentido → o grafo não é bipartido → separe os lados com uma 2-coloração antes",
    "índice fora do intervalo → a direita é numerada de 0 a `nr - 1` → não some `nl`",
  ],
  verify: "https://judge.yosupo.jp/problem/bipartite_matching",
  stress: "graphs/hopcroft-karp.cpp",
};
