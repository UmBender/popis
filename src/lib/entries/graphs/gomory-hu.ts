import type { LibraryDraft } from "../../model";
import own from "./gomory-hu.cpp?raw";
import example from "./gomory-hu.example.cpp?raw";
import dinic from "./dinic.cpp?raw";

export const gomoryHu: LibraryDraft = {
  id: "gomory-hu",
  group: "graphs",
  title: "Árvore de Gomory-Hu",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  // Dinic goes first so the template shown compiles alone.
  code: `${dinic}\n${own.replace(/^\/\/ SPDX.*\n/, "")}`,
  when: "Corte mínimo (ou fluxo máximo) entre muitos pares num grafo não dirigido: a árvore dá o valor de todos os pares com `n − 1` fluxos.",
  whenNot:
    "Para um par só, use `dinic`. Para o menor corte entre quaisquer partes, `global-min-cut`. Só grafo não dirigido.",
  io: "Entrada: `n` e arestas não dirigidas `(u, v, capacidade)`, com capacidades não negativas.\nSaída: `tree[v] = {pai, peso}`, com raiz no vértice 0 em `{-1, 0}`. O corte entre `u` e `v` é o menor peso no caminho entre eles.\nBordas: grafo desconexo dá arestas de peso 0; laços não contam.\nEfeitos: não altera as arestas.\nLimite: a árvore dá o valor, não o corte de cada par; tirar uma aresta dela não dá, nesta forma, os lados do corte.",
  complexity: { time: "n − 1 fluxos de `dinic`", memory: "O(n + m)" },
  example: { title: "A árvore de um grafo de 5 vértices", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "Árvore do exemplo",
      caption: "O corte entre 0 e 3 é o menor peso no caminho 3 – 2 – 1 – 0, que é 3.",
      diagram: {
        type: "graph",
        nodes: [
          { id: "0", label: "0", x: 0, y: 0 },
          { id: "1", label: "1", x: 1, y: 0 },
          { id: "2", label: "2", x: 2, y: 0 },
          { id: "3", label: "3", x: 3, y: 0 },
          { id: "4", label: "4", x: 4, y: 0 },
        ],
        edges: [
          { from: "0", to: "1", label: "9" },
          { from: "1", to: "2", label: "11" },
          { from: "2", to: "3", label: "3", tone: "warning" },
          { from: "3", to: "4", label: "7" },
        ],
      },
    },
  ],
  pitfalls: [
    "valores errados em grafo dirigido → a árvore depende da simetria do corte → use um fluxo por par",
    "resposta menor → só um sentido de cada aresta → adicione os dois",
    "fluxo seguinte sai menor → reaproveitou a rede já usada → monte a rede de novo a cada vértice",
  ],
  stress: "graphs/gomory-hu.cpp",
};
