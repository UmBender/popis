import type { LibraryDraft } from "../../model";
import code from "./ordered-set.cpp?raw";
import example from "./ordered-set.example.cpp?raw";

export const orderedSet: LibraryDraft = {
  id: "ordered-set",
  group: "structures",
  title: "Árvore com estatística de ordem",
  archetype: "structure",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-25",
  code,
  when: "Conjunto ou mapa ordenado que também responde quantas chaves são menores que `x` e qual é a k-ésima, com inserções e remoções entre as consultas.",
  whenNot:
    "Se os valores cabem num intervalo pequeno ou são conhecidos antes, `fenwick-tree` sobre os valores comprimidos é mais rápida. Sem consultas por posição, use `set`.",
  io: "Entrada: chaves com `<`; `OrderedMap` guarda um valor por chave.\nSaída: `order_of_key(x)` é o número de chaves estritamente menores que `x`; `find_by_order(k)` é o iterador da k-ésima, a partir de 0.\nBordas: `find_by_order` com `k >= size()` devolve `end()`; chave repetida não entra, então guarde repetidos como `{valor, id}`.\nEfeitos: remover invalida só o iterador removido.",
  complexity: { time: "O(log n) por operação", memory: "O(n)" },
  example: { title: "Repetidos com id e mapa ordenado", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "order_of_key e find_by_order numa árvore de 5 chaves",
      caption:
        "Cada nó guarda o tamanho da subárvore. Para a chave 40 há 3 menores, e `find_by_order(3)` chega em 40 descendo por esses tamanhos.",
      diagram: {
        type: "tree",
        nodes: [
          { id: "a", label: "20 (5)" },
          { id: "b", label: "10 (1)", parent: "a", side: "left" },
          { id: "c", label: "40 (3)", parent: "a", side: "right" },
          { id: "d", label: "30 (1)", parent: "c", side: "left" },
          { id: "e", label: "50 (1)", parent: "c", side: "right" },
        ],
      },
    },
  ],
  pitfalls: [
    "valores repetidos somem → a árvore é um conjunto → insira `{valor, id}`",
    "`erase` e `find` falham → `less_equal` como comparador quebra a ordem estrita → use `less` com `{valor, id}`",
    "acesso inválido → `find_by_order` fora do tamanho devolve `end()` → confira `k < size()` antes de desreferenciar",
    "não compila fora do GCC → o `pb_ds` é uma extensão do GNU C++ → no Clang com libc++ ou no MSVC use `treap`",
  ],
  stress: "structures/ordered-set.cpp",
};
