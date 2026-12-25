import type { LibraryDraft } from "../../model";
import code from "./interval-map.cpp?raw";
import example from "./interval-map.example.cpp?raw";

export const intervalMap: LibraryDraft = {
  id: "interval-map",
  group: "structures",
  title: "Mapa de intervalos",
  archetype: "structure",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "Um vetor com atribuição em trecho (`[l, r)` passa a valer `x`) em que se quer percorrer os blocos de valor igual: cores de uma faixa, donos de posições. Também chamado de árvore de Chtholly.",
  whenNot:
    "Se há soma ou mínimo em trecho com atualizações de outro tipo, use `lazy-segtree`. Se só importa quais pontos estão cobertos, use `interval-set`.",
  io: "Entrada: tamanho `n`, valor inicial `x`; trechos `[l, r)` com `0 ≤ l ≤ r ≤ n`.\nSaída: `get(i)`; `forEach(l, r, f)` chama `f(a, b, valor)` em cada trecho constante, da esquerda para a direita, recortado em `[l, r)`.\nBordas: `l = r` não altera nada nem chama `f`; `get` exige `0 ≤ i < n`.\nEfeitos: `assign` apaga os trechos cobertos; trechos vizinhos com o mesmo valor podem ficar separados.",
  complexity: {
    time: "O(log n) amortizado por `assign`, porque os trechos apagados não voltam; `get` é O(log n); `forEach` visita cada trecho e pode ser O(n)",
    memory: "O(n)",
  },
  example: {
    title: "Repintar uma faixa e listar as cores",
    code: example,
  },
  visuals: [
    {
      kind: "diagram",
      title: "Início de cada trecho e valor",
      caption:
        "Estado no fim do exemplo: o map guarda só onde cada trecho começa e o seu valor. assign(4, 9, 2) apagou os começos cobertos e cortou o trecho de valor 1 em 4.",
      diagram: {
        type: "tree",
        nodes: [
          { id: "c", label: "4: 2" },
          { id: "b", label: "2: 1", parent: "c", side: "left" },
          { id: "d", label: "9: 0", parent: "c", side: "right" },
          { id: "a", label: "0: 0", parent: "b", side: "left" },
        ],
      },
    },
  ],
  pitfalls: [
    "tempo estourado → só `forEach` em muitos trechos, sem `assign` que os apague → o O(log n) amortizado vale só para `assign`",
    "quantidade de blocos maior que o esperado → vizinhos com o mesmo valor ficam separados → junte-os dentro de `f` ao contar",
    "resposta errada ao atualizar um total → os valores antigos somem no `assign` → leia-os antes com `forEach` no mesmo trecho",
  ],
  stress: "structures/interval-map.cpp",
};
