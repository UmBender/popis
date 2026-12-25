import type { LibraryDraft } from "../../model";
import code from "./wavelet-matrix.cpp?raw";
import example from "./wavelet-matrix.example.cpp?raw";

export const waveletMatrix: LibraryDraft = {
  id: "wavelet-matrix",
  group: "structures",
  title: "Wavelet matrix",
  archetype: "structure",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-25",
  code,
  when: "Perguntas por valor num intervalo de um vetor que não muda: k-ésimo menor, quantos são menores que `x` ou iguais a `x`, o vizinho de `x` por baixo ou por cima. Responde na hora (online).",
  whenNot:
    "Com atualizações no vetor, esta estrutura não serve: use uma segment tree de conjuntos ordenados ou resolva offline. Para somar pesos por faixa de valor, use `wavelet-rectangle`.",
  io: "Entrada: um vetor estático de `long long` não negativos. Se há valores negativos, comprima: ordene os distintos e guarde a posição de cada um.\nSaída: em `[l, r)`, `kth(l, r, k)` com `k` a partir de 0, `countLess`, `countEqual`, `prev` (maior `< x`) e `next` (menor `>= x`), que dão `-1` se não há.\nBordas: nas contagens, intervalo vazio e vetor vazio dão 0; `kth` exige `0 <= k < r - l`.\nEfeitos: nenhum depois de construída.",
  complexity: {
    time: "O(n log C) para construir e O(log C) por consulta, contra O(log² n) por contagem da `merge-sort-tree`",
    memory: "O(n log C) inteiros",
  },
  example: { title: "K-ésimo, contagens e vizinhos", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "Os níveis de 2 1 3 0",
      caption:
        "Cada nível separa pelo bit seguinte, zeros antes, sem mudar a ordem dentro de cada lado. A consulta desce um nível por bit e só conta zeros.",
      diagram: {
        type: "tree",
        nodes: [
          { id: "1", label: "2 1 3 0" },
          { id: "2", label: "1 0", parent: "1", side: "left" },
          { id: "3", label: "2 3", parent: "1", side: "right" },
          { id: "4", label: "0", parent: "2", side: "left" },
          { id: "5", label: "1", parent: "2", side: "right" },
          { id: "6", label: "2", parent: "3", side: "left" },
          { id: "7", label: "3", parent: "3", side: "right" },
        ],
      },
    },
  ],
  pitfalls: [
    "resposta errada com negativos → a estrutura só lê bits de valores não negativos → comprima os valores ou some um deslocamento",
    "contagem sem os iguais a `x` → `countLess` é estrito → some `countEqual` ou passe `x + 1`",
    "k-ésimo deslocado em um → `k` começa em 0 → se o enunciado conta a partir de 1, passe `k - 1`",
    "`-1` usado como valor → `prev` ou `next` não achou → teste antes de usar",
  ],
  verify: "https://judge.yosupo.jp/problem/range_kth_smallest",
  stress: "structures/wavelet-matrix.cpp",
};
