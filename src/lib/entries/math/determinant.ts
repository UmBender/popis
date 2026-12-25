import type { LibraryDraft } from "../../model";
import code from "./determinant.cpp?raw";
import example from "./determinant.example.cpp?raw";

export const determinant: LibraryDraft = {
  id: "determinant",
  group: "math",
  title: "Determinante",
  archetype: "math",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "Testar se uma matriz é singular, contar árvores geradoras (teorema de Kirchhoff) ou áreas e volumes orientados.",
  whenNot:
    "Para resolver o sistema `A x = b`, use `gaussian-elimination`: regra de Cramer custa um determinante por variável.",
  io: "Entrada: matriz quadrada `n x n`. `determinant` pede um corpo (`double` ou `ModInt` de módulo primo); `determinantMod` aceita qualquer `m >= 1`.\nSaída: o determinante; em `determinantMod`, em `[0, m)`.\nBordas: a matriz 0 × 0 dá 1; matriz não quadrada não é checada.\nEfeitos: a matriz é copiada, a original não muda.",
  complexity: { time: "O(n³); com módulo qualquer, O(n³ + n² log m)", memory: "O(n²)" },
  example: { title: "Corpo, sinal da troca e módulo composto", code: example },
  visuals: [
    {
      kind: "steps",
      title: "Euclides nas linhas, módulo 6",
      caption:
        "Cada troca de linhas multiplica o determinante por −1; no fim, ele é o produto da diagonal.",
      columns: ["passo", "matriz", "sinal"],
      rows: [
        { cells: ["início", "[[4,1],[2,3]]", "+"] },
        { cells: ["L0 −= 2 L1, troca", "[[2,3],[0,1]]", "−"] },
        { cells: ["diagonal", "−(2 · 1) = 4 (mod 6)", "−"] },
      ],
    },
  ],
  pitfalls: [
    "sinal errado → cada troca de linha muda o sinal do determinante → inverta `det` a cada `swap`",
    "resposta errada com módulo composto → o pivô pode não ter inverso → use `determinantMod`",
    "resíduo como `1e-17` em matriz singular → arredondamento em `double` → compare com uma tolerância",
  ],
  verify: "https://judge.yosupo.jp/problem/matrix_det",
  stress: "math/determinant.cpp",
};
