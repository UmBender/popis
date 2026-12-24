import type { LibraryDraft } from "../../model";
import code from "./segtree-beats.cpp?raw";
import example from "./segtree-beats.example.cpp?raw";

export const segtreeBeats: LibraryDraft = {
  id: "segtree-beats",
  group: "structures",
  title: "Segment tree beats",
  archetype: "structure",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code: code,
  when: "`chmin`, `chmax` e soma em intervalo, com consultas de soma, mínimo e máximo.",
  whenNot: "Sem `chmin` e `chmax`, use `lazy-segtree`, mais curta e O(log n) no pior caso.",
  io: "Entrada: o vetor inicial em `long long`.\nSaída: `sum`, `min` e `max` sobre `[l, r)`.\nBordas: intervalo vazio dá 0, `LLONG_MAX` e `LLONG_MIN`; atualizações não mudam nada.\nEfeitos: consultas também empurram marcas, então não são `const`.",
  complexity: {
    time: "O(log n) amortizado sem `add`; O(log² n) amortizado com `add`",
    memory: "O(n)",
  },
  example: { title: "Limitar, levantar e somar", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "chmin(0, 4, 4) em 5 1 4 2",
      caption:
        "Condição de parada: máximo ≤ x. Marca direto se o segundo máximo estrito < x; senão desce.",
      diagram: {
        type: "tree",
        nodes: [
          { id: "1", label: "5", note: "2º = 4", tone: "accent" },
          { id: "2", label: "5", parent: "1", side: "left", note: "2º = 1" },
          { id: "3", label: "4", parent: "1", side: "right", note: "≤ 4: para", tone: "muted" },
        ],
      },
    },
  ],
  pitfalls: [
    "resposta errada com valores repetidos → o segundo máximo aceitou um valor igual ao máximo → mantenha o segundo estrito e conte os iguais",
    "mínimo errado depois de `chmin` → o nó tinha um ou dois valores distintos e só `mx` mudou → atualize também `mn` ou `mn2`",
    "estouro na soma → valores grandes vezes o tamanho do nó → mantenha as somas bem dentro de `long long`",
  ],
  verify: "https://judge.yosupo.jp/problem/range_chmin_chmax_add_range_sum",
  stress: "structures/segtree-beats.cpp",
};
