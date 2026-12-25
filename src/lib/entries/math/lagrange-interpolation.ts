import type { LibraryDraft } from "../../model";
import own from "./lagrange-interpolation.cpp?raw";
import example from "./lagrange-interpolation.example.cpp?raw";
import modint from "./modint.cpp?raw";

export const lagrangeInterpolation: LibraryDraft = {
  id: "lagrange-interpolation",
  group: "math",
  title: "Interpolação de Lagrange num ponto",
  archetype: "math",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-25",
  code: `${modint}\n${own.replace(/^\/\/ SPDX.*\n/, "")}`,
  when: "Valor em `x` de um polinômio de grau menor que o número de pontos conhecidos. Caso clássico: somas de potências `1^k + ... + n^k`, de grau `k + 1` em `n`, a partir dos `k + 2` primeiros valores.",
  whenNot:
    "Para ter os coeficientes, use `lagrange-polynomial`. Muitos valores de `x` com grau alto pedem avaliação em vários pontos com NTT.",
  io: "Entrada: `interpolateAt(xs, ys, x)` com abscissas distintas, ou `interpolateAt(ys, x)` com abscissas `0..n-1` e `n <= mod`, módulo primo.\nSaída: o valor do polinômio em `x`, como `Mint`.\nBordas: sem pontos dá 0; `x` igual a uma abscissa devolve o `y` dela; abscissas repetidas não valem.\nEfeitos: nenhum.",
  complexity: { time: "O(n²) com abscissas quaisquer; O(n) com `0..n-1`", memory: "O(n)" },
  example: { title: "Parábola e soma de quadrados", code: example },
  visuals: [
    {
      kind: "steps",
      title: "Pontos (1, 2), (3, 10) e (4, 17) em x = 2",
      caption: "Cada termo vale y na própria abscissa e 0 nas outras; a soma é o polinômio.",
      columns: ["ponto", "base em x = 2", "termo"],
      rows: [
        { cells: ["(1, 2)", "(2-3)(2-4) / (1-3)(1-4) = 1/3", "2/3"] },
        { cells: ["(3, 10)", "(2-1)(2-4) / (3-1)(3-4) = 1", "10"] },
        { cells: ["(4, 17)", "(2-1)(2-3) / (4-1)(4-3) = -1/3", "-17/3"] },
        { cells: ["soma", "", "5"] },
      ],
    },
  ],
  pitfalls: [
    "resposta errada para grau alto → faltam pontos: grau `d` pede `d + 1` → calcule mais um valor e confira",
    "valor sem sentido → abscissas iguais módulo o primo dividem por zero → garanta abscissas distintas em `[0, mod)`",
    "erro na versão O(n) → `n` maior que o primo zera os fatoriais → use primo grande",
  ],
  stress: "math/lagrange-interpolation.cpp",
};
