import type { LibraryDraft } from "../../model";
import own from "./tree-distance-histogram.cpp?raw";
import centroid from "./centroid-decomposition.cpp?raw";
import fft from "../math/fft.cpp?raw";
import example from "./tree-distance-histogram.example.cpp?raw";

export const treeDistanceHistogram: LibraryDraft = {
  id: "tree-distance-histogram",
  group: "graphs",
  title: "Histograma de distâncias na árvore",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-25",
  // The embedded templates go first so the one shown compiles alone.
  code: `${centroid}\n${fft.replace(/^\/\/ SPDX.*\n/, "")}\n${own.replace(/^\/\/ SPDX.*\n/, "")}`,
  when: "Saber quantos pares de vértices há em cada distância, para todas as distâncias de uma vez.",
  whenNot:
    "Para uma distância só, ou até K, não precisa de convolução: centroides com contagem direta, ou DP nas subárvores, bastam.",
  io: "Entrada: lista de adjacência não dirigida de uma floresta.\nSaída: `h` com `n` posições; `h[d]` conta os pares não ordenados a distância `d`.\nBordas: `h[0] = 0`; pares de árvores diferentes não entram; grafo vazio dá vetor vazio.\nEfeitos: por centroide, faz a convolução das profundidades e desconta os pares da mesma subárvore; a precisão da FFT com `double` basta até n = 2e5.",
  complexity: { time: "O(n log² n)", memory: "O(n log n)" },
  example: { title: "Árvore de seis vértices", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "Caminhos pelo centroide 1",
      caption: "Conte a convolução de toda a componente e subtraia a de cada subárvore filha.",
      diagram: {
        type: "graph",
        nodes: [
          { id: "0", label: "0", x: 0, y: 0 },
          { id: "2", label: "2", x: 0, y: 2 },
          { id: "1", label: "1", x: 1, y: 1, note: "centroide", tone: "correct" },
          { id: "3", label: "3", x: 2, y: 1 },
          { id: "4", label: "4", x: 3, y: 0 },
          { id: "5", label: "5", x: 3, y: 2 },
        ],
        edges: [
          { from: "0", to: "1", tone: "correct" },
          { from: "1", to: "2", tone: "correct" },
          { from: "1", to: "3", tone: "correct" },
          { from: "3", to: "4" },
          { from: "3", to: "5" },
        ],
      },
    },
  ],
  pitfalls: [
    "pares a mais nas distâncias pares → os dois vértices vieram da mesma subárvore → subtraia a convolução de cada filho",
    "tudo em dobro → a autoconvolução conta pares ordenados → divida por 2 no fim",
    "valores errados por uma unidade → truncar o `double` da FFT → arredonde com `llround`",
  ],
  verify: "https://judge.yosupo.jp/problem/frequency_table_of_tree_distance",
  stress: "graphs/tree-distance-histogram.cpp",
};
