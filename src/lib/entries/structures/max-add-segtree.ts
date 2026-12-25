import type { LibraryDraft } from "../../model";
import code from "./max-add-segtree.cpp?raw";
import example from "./max-add-segtree.example.cpp?raw";

export const maxAddSegtree: LibraryDraft = {
  id: "max-add-segtree",
  group: "structures",
  title: "Segment tree de soma em intervalo e máximo",
  archetype: "structure",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code: code,
  when: "Somar um valor em um intervalo e consultar o máximo de um intervalo: a versão curta de digitar, sem `push`.",
  whenNot: "Para outra operação (atribuir, somar e somar, transformação afim), use `lazy-segtree`.",
  io: "Entrada: o tamanho `n`; tudo começa em 0.\nSaída: `max(l, r)` sobre `[l, r)`.\nBordas: intervalo vazio devolve `LLONG_MIN` e `add` não muda nada.\nEfeitos: só `add` escreve; `max` é `const`.",
  complexity: { time: "O(log n) por operação", memory: "O(n)" },
  example: { title: "Somar em intervalos e consultar o máximo", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "Depois de somar 5 em todo [0, 4) de 3 1 4 1",
      caption: "A soma fica na raiz; os filhos não mudam e a consulta a acrescenta na volta.",
      diagram: {
        type: "tree",
        nodes: [
          { id: "1", label: "9", note: "lz = 5", tone: "accent" },
          { id: "2", label: "3", parent: "1", side: "left" },
          { id: "3", label: "4", parent: "1", side: "right" },
        ],
      },
    },
  ],
  pitfalls: [
    "máximo menor que o real → a volta da recursão ignorou a marca do nó → some `lz[p]` ao máximo dos filhos",
    "`std::max` não compila dentro da classe → o método `max` esconde a função → escreva `std::max`",
  ],
  stress: "structures/max-add-segtree.cpp",
};
