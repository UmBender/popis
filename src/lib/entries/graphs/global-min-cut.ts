import type { LibraryDraft } from "../../model";
import code from "./global-min-cut.cpp?raw";
import example from "./global-min-cut.example.cpp?raw";

export const globalMinCut: LibraryDraft = {
  id: "global-min-cut",
  group: "graphs",
  title: "Corte mínimo global (Stoer-Wagner)",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "O menor peso de arestas que separa um grafo não dirigido em duas partes quaisquer: não há `s` nem `t` fixos.",
  whenNot: "Com `s` e `t` dados, use `dinic`. O grafo dirigido não vale.",
  io: "Entrada: matriz `w` simétrica `n × n`, com `n ≥ 2` e pesos não negativos; `0` é aresta ausente.\nSaída: `{valor, lado}`, em que `lado` lista os vértices de uma das partes.\nBordas: grafo desconexo dá 0; a diagonal é ignorada; a soma dos pesos precisa caber em `long long`.\nEfeitos: trabalha numa cópia da matriz.",
  complexity: { time: "O(n³)", memory: "O(n²)" },
  example: { title: "Duas partes de um grafo de 5 vértices", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "Grafo do exemplo",
      caption:
        "As arestas 2 – 3 e 1 – 3, de peso total 3, formam o menor corte: {3, 4} de um lado.",
      diagram: {
        type: "graph",
        nodes: [
          { id: "0", label: "0", x: 0, y: 0 },
          { id: "1", label: "1", x: 0, y: 2 },
          { id: "2", label: "2", x: 1, y: 1 },
          { id: "3", label: "3", x: 3, y: 1, tone: "correct" },
          { id: "4", label: "4", x: 4, y: 1, tone: "correct" },
        ],
        edges: [
          { from: "0", to: "1", label: "5" },
          { from: "0", to: "2", label: "4" },
          { from: "1", to: "2", label: "6" },
          { from: "2", to: "3", label: "2", tone: "warning" },
          { from: "1", to: "3", label: "1", tone: "warning" },
          { from: "3", to: "4", label: "7" },
        ],
      },
    },
  ],
  pitfalls: [
    "corte errado → peso negativo na matriz → o algoritmo só vale para pesos não negativos",
    "arestas paralelas perdidas → `w[u][v] = c` sobrescreve → acumule com `+=`",
    "lado incompleto → o vértice fundido levou só o próprio índice → guarde o grupo de cada vértice",
  ],
  stress: "graphs/global-min-cut.cpp",
};
