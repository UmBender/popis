import type { LibraryDraft } from "../../model";
import code from "./gnu-bitset.cpp?raw";
import example from "./gnu-bitset.example.cpp?raw";

export const gnuBitset: LibraryDraft = {
  id: "gnu-bitset",
  group: "structures",
  title: "Bits ligados de um bitset",
  archetype: "structure",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-25",
  code,
  when: "Percorrer só os bits ligados de um conjunto denso, ou usar um bitset cujo tamanho só se conhece na execução.",
  whenNot:
    "Se os elementos são poucos num universo enorme, um `vector` ou `set` é melhor. Para contar, `count()` basta, sem percorrer.",
  io: "Entrada: um `bitset<N>` ou um `tr2::dynamic_bitset<>`.\nSaída: os índices dos bits ligados, em ordem crescente.\nBordas: `_Find_first` e `_Find_next` devolvem `size()` quando não há mais bit; no dinâmico, `find_first` e `find_next` fazem o mesmo.\nEfeitos: nenhum.",
  complexity: { time: "O(n / 64) mais um passo por bit ligado", memory: "n / 8 bytes" },
  example: { title: "Fixo e dinâmico", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "Saltar uma palavra zerada",
      caption:
        "Com palavras de 4 bits no desenho (na máquina são 64): a palavra zerada é pulada com uma comparação, e as outras entregam os seus bits um a um. O laço para quando a busca devolve `size()`.",
      diagram: {
        type: "memory",
        cells: [{ value: "0100" }, { value: "0000" }, { value: "0010" }],
        ranges: [
          { from: 0, to: 1, label: "first", position: "top", halfOpen: true },
          { from: 2, to: 3, label: "next", position: "bottom", halfOpen: true },
        ],
      },
    },
  ],
  pitfalls: [
    "laço sem fim ou índice inválido → `_Find_next` devolve `size()` no fim, não -1 → pare com `i < b.size()`",
    "tamanho vira zero ao limpar → no dinâmico `clear()` zera o tamanho → use `reset()`, que zera só os bits",
    "resultado errado ou falha ao combinar → `&` e `|` de bitsets dinâmicos exigem o mesmo tamanho → crie todos com o mesmo `n`",
    "`_Find_first` não existe no dinâmico → os nomes mudam → use `find_first` e `find_next`",
  ],
  stress: "structures/gnu-bitset.cpp",
};
