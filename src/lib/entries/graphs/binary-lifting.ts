import type { LibraryDraft } from "../../model";
import code from "./binary-lifting.cpp?raw";
import example from "./binary-lifting.example.cpp?raw";

export const binaryLifting: LibraryDraft = {
  id: "binary-lifting",
  group: "graphs",
  title: "Saltos binários",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-25",
  code,
  when: "K-ésimo ancestral, LCA ou busca subindo na árvore, com os pais dados em qualquer ordem, inclusive floresta.",
  whenNot:
    "Usa O(n log n) de memória. Para muitos LCAs, use `lca`; para consultas e atualizações em caminhos, use `hld`.",
  io: "Entrada: `par[v]`, com -1 na raiz, sem ciclos, em qualquer ordem.\nSaída: `kth`, `lca` e `firstTrue` devolvem um vértice ou -1.\nBordas: `kth` além da raiz é -1; `lca` de árvores diferentes é -1; `firstTrue` testa o próprio `v`.\nEfeitos: a tabela é montada no construtor, sem recursão.",
  complexity: { time: "O(n log n) de construção, O(log n) por consulta", memory: "O(n log n)" },
  example: { title: "Ancestral, LCA e primeiro pesado", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "Saltos de 1 e de 2",
      caption: "up[1][5] = up[0][up[0][5]]: dois passos de 1 formam um de 2.",
      diagram: {
        type: "graph",
        nodes: [
          { id: "0", label: "0", x: 0, y: 0 },
          { id: "1", label: "1", x: 1, y: 0 },
          { id: "3", label: "3", x: 2, y: 0 },
          { id: "5", label: "5", x: 3, y: 0, tone: "correct" },
        ],
        edges: [
          { from: "5", to: "3", directed: true },
          { from: "3", to: "1", directed: true },
          { from: "1", to: "0", directed: true },
        ],
      },
    },
  ],
  pitfalls: [
    "laço infinito na construção → `par` com ciclo ou raiz apontando para si → marque a raiz com -1",
    "resposta errada em `firstTrue` → o predicado não é monótono → use um que, uma vez verdadeiro, vale até a raiz",
    "acesso inválido → usar o -1 de `kth` como vértice → teste o retorno antes",
  ],
  verify: "https://judge.yosupo.jp/problem/jump_on_tree",
  stress: "graphs/binary-lifting.cpp",
};
