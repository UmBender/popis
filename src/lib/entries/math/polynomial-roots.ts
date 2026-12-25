import type { LibraryDraft } from "../../model";
import code from "./polynomial-roots.cpp?raw";
import example from "./polynomial-roots.example.cpp?raw";

export const polynomialRoots: LibraryDraft = {
  id: "polynomial-roots",
  group: "math",
  title: "Raízes reais de um polinômio",
  archetype: "math",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-25",
  code,
  when: "Todas as raízes reais de um polinômio em um intervalo, com grau até cerca de 20: entre duas raízes da derivada ele é monótono e a bisseção acha a raiz.",
  whenNot:
    "Uma só raiz de função monótona: faça a bisseção direto. Grau alto ou coeficientes de magnitudes muito diferentes perdem precisão em `double`. Raízes complexas ficam de fora.",
  io: "Entrada: `p[i]` multiplica `x^i`, e o intervalo fechado `[lo, hi]`.\nSaída: as raízes em ordem crescente.\nBordas: polinômio nulo ou constante devolve vazio, assim como `lo > hi`; uma raiz dupla encosta no eixo sem trocar o sinal e pode se perder.\nEfeitos: nenhum.",
  complexity: { time: "O(n³ · 100)", memory: "O(n²)" },
  example: { title: "Raízes de x³ − 7x + 6", code: example },
  visuals: [
    {
      kind: "steps",
      title: "x³ − 7x + 6 em [−10, 10]",
      caption: "Os pontos de corte são as raízes da derivada, ±√(7/3) ≈ ±1,53.",
      columns: ["trecho", "sinais nas pontas", "raiz"],
      rows: [
        { cells: ["[−10, −1,53]", "− +", "−3"] },
        { cells: ["[−1,53, 1,53]", "+ −", "1"] },
        { cells: ["[1,53, 10]", "− +", "2"] },
      ],
    },
  ],
  pitfalls: [
    "raiz sumida → raiz dupla não troca o sinal e o arredondamento a tira do zero → teste também as raízes da derivada com tolerância",
    "raízes fora → `[lo, hi]` pequeno → use o limite de Cauchy `1 + max|a_i / a_n|`",
  ],
  stress: "math/polynomial-roots.cpp",
};
