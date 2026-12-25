import type { LibraryDraft } from "../../model";
import code from "./bounded-knapsack.cpp?raw";
import example from "./bounded-knapsack.example.cpp?raw";

export const boundedKnapsack: LibraryDraft = {
  id: "bounded-knapsack",
  group: "techniques",
  title: "Mochila com quantidades",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "Escolher itens com um número limitado de cópias cada, com capacidade pequena o bastante para ser índice. A fila monótona, uma por resto de `c` módulo o peso, tira o fator da quantidade.",
  whenNot:
    "Com um de cada, use `knapsack`; com cópias ilimitadas, percorra `c` para cima. Se só importa se o peso é alcançável, use `subset-sum-bitset` ou `bounded-subset-sum`.",
  io: "Entrada: itens `{peso, valor, quantidade}` com peso e quantidade `>= 0`, valor de qualquer sinal, e `cap >= 0`.\nSaída: `dp[c]` é o maior valor com peso exato `c`; para peso até `c`, tome o máximo de `dp[0..c]`.\nBordas: peso inatingível vale `UNREACHABLE` (`LLONG_MIN`); item de peso 0 e valor positivo entra com todas as cópias.\nEfeitos: nenhum.",
  complexity: { time: "O(n · cap)", memory: "O(cap)" },
  example: { title: "Dois de peso 3 e um de peso 4, capacidade 8", code: example },
  visuals: [
    {
      kind: "steps",
      title: "dp[0..8] depois de cada item; - é inatingível",
      columns: ["item (peso, valor, quantidade)", "dp"],
      rows: [
        { cells: ["nenhum", "0 - - - - - - - -"] },
        { cells: ["(3, 5, 2)", "0 - - 5 - - 10 - -"] },
        { cells: ["(4, 6, 1)", "0 - - 5 6 - 10 11 -"] },
      ],
    },
  ],
  pitfalls: [
    "soma de lixo ou estouro → `UNREACHABLE` somado como se fosse valor → teste antes de somar",
    "resposta menor que a certa → `dp[cap]` lido como peso até `cap` → ele é o de peso exato; tome o máximo",
    "item além da quantidade → janela sem expirar a frente → descarte os `k` abaixo de `k - quantidade`",
  ],
  stress: "techniques/bounded-knapsack.cpp",
};
