import type { LibraryDraft } from "../../model";
import code from "./bump-allocator.cpp?raw";
import example from "./bump-allocator.example.cpp?raw";

export const bumpAllocator: LibraryDraft = {
  id: "bump-allocator",
  group: "infra",
  title: "Alocador sem liberação",
  archetype: "infra",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-25",
  code,
  when: "Quando o tempo vai em `new` e `delete`: `set`, `map` ou nós de árvore alocados aos milhões. Troca memória por tempo. `SmallPtr` corta os ponteiros dos nós pela metade.",
  whenNot: "Quando há muitas remoções e inserções: nada volta, e o consumo só cresce.",
  io: "Entrada: o tipo do elemento no alocador; um ponteiro do bloco (ou nulo) no `SmallPtr`.\nSaída: memória alinhada de um bloco estático; o `SmallPtr` se usa como ponteiro.\nBordas: pedido que não cabe lança `bad_alloc`; `deallocate` não faz nada.\nEfeitos: avança o contador global `bumpUsed`.",
  complexity: { time: "O(1) por alocação", memory: "O(BUMP_BYTES): 64 MiB fixos" },
  example: {
    title: "Um `set` e uma lista ligada no bloco",
    code: example,
  },
  visuals: [],
  pitfalls: [
    "erro de memória no juiz → o bloco tem tamanho fixo de 64 MiB, além do resto do programa → ajuste `BUMP_BYTES` ao limite",
    "`bad_alloc` só depois de alguns casos → vários testes no mesmo processo acumulam, pois nada é liberado → destrua os contêineres e zere `bumpUsed` entre eles",
    "`SmallPtr` aponta para lixo → o ponteiro não veio do bloco (pilha, `new`) → só guarde endereços devolvidos por `bumpAlloc`",
  ],
  stress: "infra/bump-allocator.cpp",
};
