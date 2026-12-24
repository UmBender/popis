import type { LibraryDraft } from "../../model";
import code from "./hungarian.cpp?raw";
import example from "./hungarian.example.cpp?raw";

export const hungarian: LibraryDraft = {
  id: "hungarian",
  group: "graphs",
  title: "Algoritmo húngaro",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "Atribuição de custo mínimo em matriz densa: cada linha ganha uma coluna só sua, com `n` e `m` em centenas.",
  whenNot:
    "Sem custos, use `hopcroft-karp`; grafo esparso ou com capacidades, fluxo de custo mínimo.",
  io: "Entrada: matriz `a` de custos com `n` linhas e `m` colunas, `n ≤ m`; negativos podem.\nSaída: o custo mínimo e a coluna de cada linha.\nBordas: sem linhas devolve `{0, {}}`; colunas que sobram ficam livres.\nEfeitos: não altera a matriz.",
  complexity: { time: "O(n² m)", memory: "O(n + m), além da matriz" },
  example: { title: "Mínimo e máximo de uma matriz 3 × 3", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "Atribuição mínima do exemplo",
      caption:
        "Linhas à esquerda, colunas à direita. A célula mais barata (B com 1, custo 0) fica de fora.",
      diagram: {
        type: "graph",
        nodes: [
          { id: "A", label: "A", x: 0, y: 0 },
          { id: "B", label: "B", x: 0, y: 1 },
          { id: "C", label: "C", x: 0, y: 2 },
          { id: "0", label: "0", x: 2, y: 0 },
          { id: "1", label: "1", x: 2, y: 1 },
          { id: "2", label: "2", x: 2, y: 2 },
        ],
        edges: [
          { from: "A", to: "1", label: "1", tone: "correct" },
          { from: "B", to: "0", label: "2", tone: "correct" },
          { from: "C", to: "2", label: "2", tone: "correct" },
        ],
      },
    },
  ],
  pitfalls: [
    "acesso fora da matriz ou laço → mais linhas que colunas → com `n > m`, passe a transposta e leia `col` ao contrário",
    "resultado mínimo quando se queria máximo → o algoritmo só minimiza → negue os custos e negue o total",
    "par proibido escolhido → custo proibido pequeno demais → use um valor maior que a soma dos outros e confira se ele entrou",
  ],
  verify: "https://judge.yosupo.jp/problem/assignment",
  stress: "graphs/hungarian.cpp",
};
