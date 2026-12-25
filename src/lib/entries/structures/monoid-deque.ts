import type { LibraryDraft } from "../../model";
import code from "./monoid-deque.cpp?raw";
import example from "./monoid-deque.example.cpp?raw";

export const monoidDeque: LibraryDraft = {
  id: "monoid-deque",
  group: "structures",
  title: "Deque de monoide",
  archetype: "structure",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "O agregado de uma sequência que ganha e perde elementos nas duas pontas, com `op` associativa sem inversa: janela deslizante com gcd, mínimo, produto de matrizes ou composição de funções.",
  whenNot:
    "Se o vetor é estático e a operação é idempotente, use `sparse-table`. Se há atualizações no meio, use `segtree`.",
  io: "Entrada: o tipo `T`, uma `op` associativa (não precisa ser comutativa) e o neutro `e()`.\nSaída: `query()` é o agregado da frente para trás, `e()` se vazia; `size()` conta os elementos.\nBordas: `popBack` e `popFront` exigem o deque não vazio.\nEfeitos: um pop em um lado vazio redistribui metade dos elementos para cada pilha.",
  complexity: {
    time: "O(1) amortizado por operação, contando chamadas de `op`",
    memory: "O(n)",
  },
  example: {
    title: "gcd de uma janela nas duas pontas",
    code: example,
  },
  visuals: [
    {
      kind: "diagram",
      title: "Duas pilhas com o agregado acumulado",
      caption:
        "A sequência a b c d e f é cortada no meio. Cada pilha guarda o agregado do meio até cada elemento (o topo cobre a metade toda), e query() combina os dois topos. Quando um lado esvazia, as duas são refeitas com metade cada.",
      diagram: {
        type: "tree",
        nodes: [
          { id: "q", label: "query()" },
          { id: "f", label: "a·b·c", parent: "q", side: "left" },
          { id: "t", label: "d·e·f", parent: "q", side: "right" },
          { id: "g", label: "b·c", parent: "f", side: "left" },
          { id: "h", label: "d·e", parent: "t", side: "right" },
        ],
      },
    },
  ],
  pitfalls: [
    "resultado errado com composição → a ordem dos argumentos de `op` foi invertida → `op(x, y)` recebe `x` antes de `y` na sequência",
    "erro de execução → pop com o deque vazio → confira `size()` antes",
    "resposta errada com a janela vazia → `e()` não é o neutro de `op` → confira op(e(), x) = x = op(x, e())",
  ],
  stress: "structures/monoid-deque.cpp",
};
