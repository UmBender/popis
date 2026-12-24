import type { LibraryDraft } from "../../model";
import code from "./hld.cpp?raw";
import example from "./hld.example.cpp?raw";

export const hld: LibraryDraft = {
  id: "hld",
  group: "graphs",
  title: "Heavy-light decomposition",
  archetype: "structure",
  origin: "tree/hld.cpp",
  author: "Gustavo Bender",
  date: "2026-12-23",
  code,
  when: "Consultas e atualizações em caminhos ou subárvores de uma árvore fixa, com uma segtree sobre as posições.",
  whenNot:
    "Se só precisa do LCA ou da distância, use o verbete `lca`; se só há consultas em subárvore, o tin/tout basta.",
  io: "Entrada: lista de adjacência não dirigida de uma árvore e a raiz (0 por padrão).\nSaída: `pos[v]`, `segments(u, v)`, `path(u, v)`, `subtree(v)`, `lca`, `dist`, `kthAncestor` e `jump`.\nBordas: intervalos `[l, r)`; `edges = true` tira o LCA; `k` fora do caminho dá -1.\nEfeitos: pré-processa no construtor, sem recursão; as consultas não mudam nada.",
  complexity: { time: "O(n) para montar, O(log n) intervalos por caminho", memory: "O(n)" },
  example: { title: "Caminho em ordem e valor em aresta", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "Cadeias pesadas da árvore do exemplo",
      caption: "A nota é pos[v]: cada cadeia e cada subárvore ocupam posições seguidas.",
      diagram: {
        type: "tree",
        nodes: [
          { id: "0", label: "0", note: "0", tone: "correct" },
          { id: "1", label: "1", parent: "0", note: "1", tone: "correct" },
          { id: "2", label: "2", parent: "0", note: "4" },
          { id: "3", label: "3", parent: "1", note: "2", tone: "correct" },
          { id: "4", label: "4", parent: "1", note: "3" },
        ],
      },
    },
  ],
  pitfalls: [
    "soma errada com valor em aresta → o LCA guarda a aresta para o próprio pai → passe `edges = true` e grave cada aresta no vértice filho",
    "resultado errado em operação não comutativa → `segments` ignora ordem e sentido → use `path` e, quando `up`, consulte a segtree invertida",
    "índice trocado na segtree → o vértice `v` mora em `pos[v]` → monte o array por `pos`",
  ],
  verify: "https://judge.yosupo.jp/problem/vertex_add_path_sum",
  stress: "graphs/hld.cpp",
};
