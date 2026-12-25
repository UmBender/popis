import type { LibraryDraft } from "../../model";
import code from "./mod-sqrt.cpp?raw";
import example from "./mod-sqrt.example.cpp?raw";

export const modSqrt: LibraryDraft = {
  id: "mod-sqrt",
  group: "math",
  title: "Raiz quadrada modular",
  archetype: "math",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "Resolver `x² ≡ a (mod p)` com `p` primo: equações quadráticas módulo `p`, por exemplo.",
  whenNot:
    "Módulo composto precisa de fatoração: resolva em cada potência de primo e junte com `crt`. Para raiz de outro grau, use `discrete-log`.",
  io: "Entrada: `p` primo até 2e9, `a` de qualquer sinal.\nSaída: a menor raiz em `[0, p)`, ou -1 se não há.\nBordas: `a = 0` dá 0; `p = 2` devolve `a mod 2`. A outra raiz é `p − x`.\nEfeitos: nenhum.",
  complexity: { time: "O(log² p)", memory: "O(1)" },
  example: { title: "Raízes, e um caso sem raiz", code: example },
  visuals: [
    {
      kind: "steps",
      title: "modSqrt(2, 7)",
      caption:
        "Critério de Euler: a é quadrado se a^((p−1)/2) ≡ 1. Aqui p − 1 = 2·3 (s = 1, q = 3) e t já começa em 1.",
      columns: ["conta", "valor"],
      rows: [
        { cells: ["2^3 mod 7 (critério de Euler)", "1: há raiz"] },
        { cells: ["t = a^q = 2^3", "1"] },
        { cells: ["x = a^((q+1)/2) = 2^2", "4"] },
        { cells: ["menor de x e p − x", "3"] },
      ],
    },
  ],
  pitfalls: [
    "só uma das raízes é testada → as duas são `x` e `p − x` → o template devolve a menor; calcule a outra",
    "laço sem fim na busca do não resíduo → `p` composto → o algoritmo vale só para primos; módulo composto precisa de fatoração",
    "caso p = 2 ou a = 0 dando -1 → o critério de Euler não vale ali → trate antes, como o template faz",
    "produto estourado → `p` acima de 3e9 → troque a multiplicação por uma em `__int128`",
  ],
  stress: "math/mod-sqrt.cpp",
};
