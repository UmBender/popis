import type { LibraryDraft } from "../../model";
import code from "./kruskal-tree.cpp?raw";
import example from "./kruskal-tree.example.cpp?raw";

export const kruskalTree: LibraryDraft = {
  id: "kruskal-tree",
  group: "graphs",
  title: "Árvore de reconstrução de Kruskal",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-25",
  code,
  when: "Consultas sobre a maior aresta do melhor caminho (minimax) ou sobre quantos vértices se alcançam usando só arestas de peso até `x`.",
  whenNot:
    "Para só o peso da árvore geradora mínima, Kruskal com `dsu` basta. Consultas offline de conectividade também saem com `dsu`, ordenando por limiar. Grafo dirigido pede `directed-mst`.",
  io: "Entrada: `n` vértices e arestas `(u, v, peso)` de um grafo não dirigido; pesos negativos valem.\nSaída: `par`, `child`, `weight` e `leaves` de cada nó (folhas 0..n-1, internos em ordem não decrescente de peso) e `total`, o peso da floresta geradora mínima.\nBordas: `par` é -1 nas raízes; folhas têm filhos -1 e peso 0; grafo desconexo vira floresta; laços são ignorados.\nEfeitos: ordena uma cópia das arestas.",
  complexity: { time: "O(n + m log m)", memory: "O(n + m)" },
  example: { title: "Cinco vértices", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "Cada união vira um nó",
      caption:
        "O peso do LCA de duas folhas é o menor limiar que as liga. Para os vértices alcançáveis com peso até x, suba enquanto o pai pesa até x e conte as folhas.",
      diagram: {
        type: "graph",
        nodes: [
          { id: "8", label: "8", x: 1.5, y: 0, note: "peso 7", tone: "accent" },
          { id: "7", label: "7", x: 0.5, y: 1, note: "peso 3" },
          { id: "6", label: "6", x: 2.5, y: 1, note: "peso 2" },
          { id: "0", label: "0", x: 0, y: 2 },
          { id: "5", label: "5", x: 1, y: 2, note: "peso 1" },
          { id: "3", label: "3", x: 2, y: 2 },
          { id: "4", label: "4", x: 3, y: 2 },
          { id: "1", label: "1", x: 0.5, y: 3 },
          { id: "2", label: "2", x: 1.5, y: 3 },
        ],
        edges: [
          { from: "8", to: "7" },
          { from: "8", to: "6" },
          { from: "7", to: "0" },
          { from: "7", to: "5" },
          { from: "6", to: "3" },
          { from: "6", to: "4" },
          { from: "5", to: "1" },
          { from: "5", to: "2" },
        ],
      },
    },
  ],
  pitfalls: [
    "vetores pequenos demais → são até 2n - 1 nós, não n → dimensione pelas posições de `par`",
    "ancestral errado no DSU → unir por tamanho perde o nó mais novo → o representante é sempre o nó criado",
    "LCA inexistente → as folhas estão em componentes diferentes → teste as raízes antes",
  ],
  verify: "https://codeforces.com/problemset/problem/1706/E",
  stress: "graphs/kruskal-tree.cpp",
};
