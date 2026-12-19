import type { LibraryDraft } from "../../model";
import code from "./segtree.cpp?raw";
import example from "./segtree.example.cpp?raw";

export const segtree: LibraryDraft = {
  id: "segtree",
  group: "structures",
  title: "Segment tree",
  archetype: "structure",
  origin: "dsa/segtree.cpp",
  author: "Gustavo Bender",
  date: "2026-12-19",
  code,
  when: "Consultas de intervalo sobre qualquer monoide com atualização de um ponto, inclusive operações não comutativas, e busca na árvore.",
  whenNot:
    "Atualização de intervalos pede a lazy segment tree; só somas, a Fenwick é menor; sem atualizações e operação idempotente, a sparse table.",
  io: "Entrada: `op` associativa, `e` identidade, tamanho ou vetor.\nSaída: `query(l, r)` sobre `[l, r)`; `maxRight` e `minLeft` pelo predicado.\nBordas: intervalo vazio dá `e()`; `pred(e())` precisa ser verdadeiro.\nEfeitos: `set` recalcula o caminho até a raiz.",
  complexity: { time: "O(log n) por operação, O(n) para construir", memory: "O(n)" },
  example: { title: "Soma de intervalo e busca", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "Somas de 3 1 4 1",
      caption: "O nó i tem filhos 2i e 2i+1; as folhas começam em sz.",
      diagram: {
        type: "tree",
        nodes: [
          { id: "1", label: "9" },
          { id: "2", label: "4", parent: "1", side: "left" },
          { id: "3", label: "5", parent: "1", side: "right" },
          { id: "4", label: "3", parent: "2", side: "left" },
          { id: "5", label: "1", parent: "2", side: "right" },
          { id: "6", label: "4", parent: "3", side: "left" },
          { id: "7", label: "1", parent: "3", side: "right" },
        ],
      },
    },
  ],
  pitfalls: [
    "resposta errada em operação não comutativa → ordem trocada ao juntar os lados → mantenha `sl` e `sr` separados",
    "mínimo sempre zero → `e()` não é a identidade de `op` → para `min`, devolva o maior valor do tipo",
  ],
  verify: "https://judge.yosupo.jp/problem/point_set_range_composite",
  stress: "structures/segtree.cpp",
};
