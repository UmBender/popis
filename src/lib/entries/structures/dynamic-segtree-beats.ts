import type { LibraryDraft } from "../../model";
import code from "./dynamic-segtree-beats.cpp?raw";
import example from "./dynamic-segtree-beats.example.cpp?raw";

export const dynamicSegtreeBeats: LibraryDraft = {
  id: "dynamic-segtree-beats",
  group: "structures",
  title: "Segment tree beats dinâmica",
  archetype: "structure",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code: code,
  when: "As operações de `segtree-beats` num domínio de até 1e18 posições, com tudo começando em 0 e sem conhecer as posições antes.",
  whenNot: "Com as posições conhecidas antes, comprima e use `segtree-beats`, mais rápida e leve.",
  io: "Entrada: o domínio `[lo, hi)`.\nSaída: `sum`, `min` e `max` sobre `[l, r)` dentro do domínio.\nBordas: intervalo vazio dá 0, `LLONG_MAX` e `LLONG_MIN`; a soma de cada nó precisa caber em `long long`.\nEfeitos: atualizações e consultas podem criar nós.",
  complexity: {
    time: "O(log² C) amortizado por operação, C = hi − lo",
    memory: "O(q log C) nós para q operações",
  },
  example: { title: "Domínio de 1e18 posições", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "add(0, 1, 5) em [0, 4)",
      caption: "Só o caminho até o intervalo ganha filhos; um nó sem filhos tem um valor só.",
      diagram: {
        type: "tree",
        nodes: [
          { id: "1", label: "5", note: "[0, 4)", tone: "accent" },
          { id: "2", label: "5", parent: "1", side: "left", note: "[0, 2)" },
          { id: "3", label: "0", parent: "1", side: "right", note: "sem filhos", tone: "muted" },
          { id: "4", label: "5", parent: "2", side: "left", note: "[0, 1)" },
          { id: "5", label: "0", parent: "2", side: "right", note: "[1, 2)" },
        ],
      },
    },
  ],
  pitfalls: [
    "soma negativa sem sentido → valor vezes comprimento passou de `long long` → limite os valores pelo tamanho do domínio",
    "referência inválida ao criar nós → `push_back` realocou o vetor → guarde índices, não referências",
  ],
  stress: "structures/dynamic-segtree-beats.cpp",
};
