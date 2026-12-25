import type { LibraryDraft } from "../../model";
import code from "./mergeable-heap.cpp?raw";
import example from "./mergeable-heap.example.cpp?raw";

export const mergeableHeap: LibraryDraft = {
  id: "mergeable-heap",
  group: "structures",
  title: "Heap com junção",
  archetype: "structure",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-25",
  code,
  when: "Fila de prioridade que se junta com outra, ou que muda e remove um elemento qualquer pelo handle: Dijkstra com redução de chave, ou um heap por componente ou subárvore.",
  whenNot:
    "Sem junção nem `modify`, use `priority_queue`, que é mais rápida. Se precisa do k-ésimo ou de percorrer em ordem, use `ordered-set`.",
  io: "Entrada: valores de `T` e o comparador; `less` deixa o maior no topo.\nSaída: `push` devolve o handle do elemento; `top` é o maior segundo `Cmp`.\nBordas: `top` e `pop` exigem heap não vazia; o handle vale até o elemento sair.\nEfeitos: `join` move tudo para este heap e esvazia o outro; o handle continua válido depois do `join`.",
  complexity: {
    time: "O(1) para `push`, `top` e `join`; O(log n) amortizado para `pop`, `erase` e `modify`",
    memory: "O(n)",
  },
  example: { title: "Junção, modify e erase", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "a.join(b) pendura uma raiz na outra",
      caption:
        "A heap de pareamento junta em O(1): a raiz menor vira filha da maior. Por isso não precisa juntar o menor para o maior, e o handle de cada nó não muda.",
      diagram: {
        type: "tree",
        nodes: [
          { id: "9", label: "9 (raiz de a)" },
          { id: "4", label: "4", parent: "9", side: "left" },
          { id: "7", label: "7 (raiz de b)", parent: "9", side: "right" },
          { id: "1", label: "1", parent: "7", side: "left" },
        ],
      },
    },
  ],
  pitfalls: [
    "junção lenta feita à mão → mover elemento a elemento do menor para o maior custa um log a mais → chame `join`, que não tem esse custo",
    "erro de memória ao usar um handle → o elemento já saiu com `pop` ou `erase` → descarte o handle junto",
    "heap vazia sem querer → `join` esvazia o outro heap → use só o heap que recebeu",
    "mínimo pedido vindo máximo → o padrão é `less`, como no `std` → declare `MergeableHeap<T, greater<T>>`",
  ],
  stress: "structures/mergeable-heap.cpp",
};
