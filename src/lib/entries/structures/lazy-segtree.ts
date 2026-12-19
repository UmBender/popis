import type { LibraryDraft } from "../../model";
import code from "./lazy-segtree.cpp?raw";
import example from "./lazy-segtree.example.cpp?raw";

export const lazySegtree: LibraryDraft = {
  id: "lazy-segtree",
  group: "structures",
  title: "Segment tree com lazy",
  archetype: "structure",
  origin: "dsa/lazy-segtree.cpp",
  author: "Gustavo Bender",
  date: "2026-12-19",
  code,
  when: "Atualizar um intervalo inteiro e consultar intervalos: somar e somar, atribuir e mínimo, transformação afim.",
  whenNot:
    "Se a atualização é só em um ponto, a segment tree simples é mais curta e rápida; se não há consultas intercaladas, use vetor de diferenças.",
  io: "Entrada: `op`, `e`, `mapping`, `compose`, `id`, tamanho ou vetor.\nSaída: `query(l, r)` sobre `[l, r)`.\nBordas: intervalo vazio dá `e()` e `apply` vazio não faz nada.\nEfeitos: consultas também empurram marcas, então não são `const`.",
  complexity: { time: "O(log n) por operação", memory: "O(n)" },
  example: { title: "Somar em intervalo, consultar soma", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "Depois de somar 10 em todo [0, 4) de 3 1 4 1",
      caption: "A raiz já mostra o novo valor; a marca espera para descer aos filhos.",
      diagram: {
        type: "tree",
        nodes: [
          { id: "1", label: "49", note: "lz = 10", tone: "accent" },
          { id: "2", label: "4", parent: "1", side: "left", note: "ainda velho" },
          { id: "3", label: "5", parent: "1", side: "right", note: "ainda velho" },
        ],
      },
    },
  ],
  pitfalls: [
    "soma errada por um fator → `mapping` ignora o tamanho do nó → guarde `len` junto da soma",
    "resultado errado com atribuição seguida de soma → `compose(f, g)` na ordem trocada → `f` é aplicada depois de `g`",
  ],
  verify: "https://judge.yosupo.jp/problem/range_affine_range_sum",
  stress: "structures/lazy-segtree.cpp",
};
