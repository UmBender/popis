import type { LibraryDraft } from "../../model";
import own from "./lagrange-polynomial.cpp?raw";
import example from "./lagrange-polynomial.example.cpp?raw";
import modint from "./modint.cpp?raw";

export const lagrangePolynomial: LibraryDraft = {
  id: "lagrange-polynomial",
  group: "math",
  title: "Polinômio interpolador",
  archetype: "math",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-25",
  code: `${modint}\n${own.replace(/^\/\/ SPDX.*\n/, "")}`,
  when: "Quando precisa dos coeficientes do polinômio que passa pelos pontos, para derivar, somar ou avaliar muitas vezes.",
  whenNot:
    "Para o valor num único ponto, use `lagrange-interpolation`. Em `double` a interpolação perde precisão rápido, já com poucas dezenas de pontos. `n` na casa de 10^5 pede NTT.",
  io: "Entrada: abscissas distintas `xs` e valores `ys`, de mesmo tamanho, módulo primo.\nSaída: exatamente `n` coeficientes, do menor para o maior grau (os zeros do fim ficam).\nBordas: sem pontos dá vetor vazio; um ponto dá o polinômio constante.\nEfeitos: nenhum.",
  complexity: { time: "O(n²)", memory: "O(n)" },
  example: { title: "Três pontos", code: example },
  visuals: [
    {
      kind: "steps",
      title: "Pontos (0, 1), (1, 6) e (2, 17)",
      caption: "Monta o produto de todos os (x - xi) uma vez e divide por um fator de cada vez.",
      columns: ["passo", "polinômio"],
      rows: [
        { cells: ["produto", "x(x-1)(x-2) = x^3 - 3x^2 + 2x"] },
        { cells: ["ponto 0", "1/2 · (x^2 - 3x + 2)"] },
        { cells: ["ponto 1", "-6 · (x^2 - 2x)"] },
        { cells: ["ponto 2", "17/2 · (x^2 - x)"] },
        { cells: ["soma", "3x^2 + 2x + 1"] },
      ],
    },
  ],
  pitfalls: [
    "coeficientes lidos ao contrário → o índice é o grau → `a[0]` é o termo constante",
    "divisão por zero silenciosa → duas abscissas iguais módulo o primo → elimine repetidas antes",
  ],
  stress: "math/lagrange-polynomial.cpp",
};
