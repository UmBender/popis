import type { LibraryDraft } from "../../model";
import code from "./link-cut-tree.cpp?raw";
import example from "./link-cut-tree.example.cpp?raw";

export const linkCutTree: LibraryDraft = {
  id: "link-cut-tree",
  group: "graphs",
  title: "Link-cut tree",
  archetype: "structure",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-25",
  code,
  when: "Floresta que ganha e perde arestas, com conectividade e produto de caminho (soma, máximo, composição).",
  whenNot:
    "Só responde sobre caminhos, não sobre subárvores. Se a árvore não muda, use `hld`, mais simples e com constante menor.",
  io: "Entrada: `n` vértices, o monoide `op` e `e`, e valores dados por `set`.\nSaída: `query(u, v)` é o produto de `u` até `v`, incluindo os dois.\nBordas: `link` de ligados e `cut` sem aresta devolvem falso; sem caminho, `query` devolve `e()`.\nEfeitos: até as consultas reorganizam a estrutura.",
  complexity: { time: "O(log n) por operação, com amortização", memory: "O(n)" },
  example: { title: "Caminho com composição não comutativa", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "Caminhos preferidos de uma árvore",
      caption:
        "Cada caminho preferido (destacado) vira uma splay tree ordenada pela profundidade; as outras arestas só guardam o pai.",
      diagram: {
        type: "tree",
        nodes: [
          { id: "0", label: "0", tone: "correct" },
          { id: "1", label: "1", parent: "0", tone: "correct" },
          { id: "2", label: "2", parent: "1", tone: "correct" },
          { id: "3", label: "3", parent: "1" },
          { id: "4", label: "4", parent: "0" },
        ],
      },
    },
  ],
  pitfalls: [
    "caminho na ordem errada → `op` não comutativa com um só agregado → guarde também o invertido e troque os dois ao inverter",
    "lentidão em cadeia longa → esquecer o splay no fim do acesso quebra a amortização → todo acesso termina em `splay(x)`",
    "`cut` remove o que não é aresta → `u` e `v` só estão ligados → confira que o caminho tem exatamente os dois vértices",
  ],
  verify: "https://judge.yosupo.jp/problem/dynamic_tree_vertex_set_path_composite",
  stress: "graphs/link-cut-tree.cpp",
};
