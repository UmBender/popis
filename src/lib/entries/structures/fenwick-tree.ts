import type { LibraryDraft } from "../../model";
import code from "./fenwick-tree.cpp?raw";
import example from "./fenwick-tree.example.cpp?raw";

export const fenwickTree: LibraryDraft = {
  id: "fenwick-tree",
  group: "structures",
  title: "Fenwick (BIT)",
  archetype: "structure",
  origin: "dsa/fenwick-tree.cpp",
  author: "Gustavo Bender",
  date: "2026-12-19",
  code,
  when: "Soma de intervalo com atualização em um ponto, contagem de inversões, k-ésimo por `lowerBound`.",
  whenNot:
    "Para mínimo ou máximo de intervalo (não há inversa), use a segment tree; sem atualizações, um vetor de somas de prefixo.",
  io: "Entrada: tamanho ou vetor; índices a partir de 0.\nSaída: `sum(l, r)` sobre `[l, r)`; `lowerBound(s)` é o menor `r` com `sum(r) >= s`.\nBordas: `sum(l, l) = 0`; `lowerBound` devolve `n + 1` se não há e exige valores não negativos.\nEfeitos: `add` e `set` alteram a árvore.",
  complexity: { time: "O(log n) por operação, O(n) para construir", memory: "O(n)" },
  example: { title: "Soma, atualização e busca", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "O que cada posição de t cobre, para a = 3 1 4 1 5",
      caption: "t[i-1] soma os (i & -i) elementos que terminam em a[i-1].",
      diagram: {
        type: "memory",
        cells: [
          { value: "3", label: "a[0..1)" },
          { value: "4", label: "a[0..2)" },
          { value: "4", label: "a[2..3)" },
          { value: "9", label: "a[0..4)" },
          { value: "5", label: "a[4..5)" },
        ],
      },
    },
  ],
  pitfalls: [
    "soma falta um elemento → `sum(r)` é o prefixo `[0, r)` e não inclui `r` → passe `r + 1` para incluir",
    "estouro silencioso → `T = int` em somas grandes → use o padrão `long long`",
  ],
  verify: "https://judge.yosupo.jp/problem/point_add_range_sum",
  stress: "structures/fenwick-tree.cpp",
};
