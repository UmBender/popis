import type { LibraryDraft } from "../../model";
import code from "./subset-sum-bitset.cpp?raw";
import example from "./subset-sum-bitset.example.cpp?raw";

export const subsetSumBitset: LibraryDraft = {
  id: "subset-sum-bitset",
  group: "techniques",
  title: "Soma de subconjunto com bitset",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "Saber quais somas um subconjunto dos pesos alcança, e recuperar um subconjunto, com a soma total `S` até uns milhões.",
  whenNot:
    "Se `S` não serve de índice, use meet-in-the-middle. Com muitos itens iguais, agrupe `k` cópias em blocos de 1, 2, 4, …: sobram O(√S) itens e o custo fica O(S √S / 64).",
  io: "Entrada: pesos `>= 0` cuja soma cabe num `int`.\nSaída: `can[s]` para `s` em `[0, S]` e `subsetFor(s)`, índices crescentes; `last[s]` é o último item de `s`, ou -1.\nBordas: a soma 0 é sempre possível e o subconjunto dela é vazio; item de peso 0 nunca é escolhido.\nEfeitos: nenhum; o `struct` guarda uma cópia dos pesos.",
  complexity: { time: "O(n · S / 64 + S)", memory: "O(S)" },
  example: { title: "Pesos 3, 5 e 6; um subconjunto de soma 11", code: example },
  visuals: [
    {
      kind: "steps",
      title: "Somas novas em cada passo, com o último item gravado",
      columns: ["item (índice: peso)", "somas novas", "somas possíveis"],
      rows: [
        { cells: ["nenhum", "0", "0"] },
        { cells: ["0: 3", "3", "0 3"] },
        { cells: ["1: 5", "5 8", "0 3 5 8"] },
        { cells: ["2: 6", "6 9 11 14", "0 3 5 6 8 9 11 14"] },
      ],
    },
  ],
  pitfalls: [
    "subconjunto com item repetido → `last` regravado por um item posterior → grave o último item só quando a soma aparece pela primeira vez, para recuperar sem repetir",
    "lixo ou laço sem fim em `subsetFor` → soma impossível → teste `can[s]` antes",
    "tempo estourado com pesos repetidos → um passo por cópia → agrupe os itens iguais; os índices passam a ser os dos blocos",
  ],
  stress: "techniques/subset-sum-bitset.cpp",
};
