import type { LibraryDraft } from "../../model";
import code from "./euler-phi.cpp?raw";
import example from "./euler-phi.example.cpp?raw";

export const eulerPhi: LibraryDraft = {
  id: "euler-phi",
  group: "math",
  title: "Função φ de Euler e função de Möbius",
  archetype: "math",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "Contar os coprimos com `n`, reduzir um expoente enorme módulo `m`, ou precisar de φ ou μ para todo número até `n`.",
  whenNot:
    "Para as somas de φ ou μ até `n` grande demais para um crivo, use `totient-mobius-sums`. Para muitos `n` isolados e enormes, fatore com `factorization`.",
  io: "Entrada: `eulerPhi(n)` com `n >= 1`; as tabelas com `n >= 0`.\nSaída: φ(n), ou vetores de índices `0..n` com `phi[0] = mu[0] = 0`.\nBordas: φ(1) = 1 e μ(1) = 1; μ(n) é 0 quando `n` tem um fator ao quadrado.\nEfeitos: nenhum.",
  complexity: {
    time: "O(√n) por número; O(n) por tabela",
    memory: "O(1) por número; O(n) por tabela",
  },
  example: { title: "Um valor e as duas tabelas", code: example },
  visuals: [
    {
      kind: "steps",
      title: "eulerPhi(360), com 360 = 2^3 · 3^2 · 5",
      caption:
        "Cada primo distinto p tira a fração 1/p do que sobrou. Pelo teorema de Euler, a^φ(m) ≡ 1 (mod m) se gcd(a, m) = 1.",
      columns: ["primo", "conta", "r depois"],
      rows: [
        { cells: ["início", "r = n", "360"] },
        { cells: ["2", "360 − 360/2", "180"] },
        { cells: ["3", "180 − 180/3", "120"] },
        { cells: ["5", "120 − 120/5", "96"] },
      ],
    },
  ],
  pitfalls: [
    "resto errado num expoente enorme → usar `e mod φ(m)` com base não coprima com `m` → se `e >= log2(m)`, use `(e mod φ(m)) + φ(m)`, que vale para qualquer base pelo teorema de Euler generalizado",
    "o caso n = 1 sai 0 → tratar 1 como primo → φ(1) = 1, pois gcd(1, 1) = 1",
    "soma de inclusão e exclusão errada → dar sinal a um divisor com fator ao quadrado → ali μ é 0, pule o termo",
    "memória estourada → tabela para um `n` de 1e9 → fatore os números um a um com `eulerPhi`",
  ],
  stress: "math/euler-phi.cpp",
};
