import type { LibraryDraft } from "../../model";
import own from "./circle-line.cpp?raw";
import example from "./circle-line.example.cpp?raw";
import { withPoint } from "../with-point";

const code = withPoint(own);

export const circleLine: LibraryDraft = {
  id: "circle-line",
  group: "geometry",
  title: "Círculo com reta",
  archetype: "math",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "Achar onde uma reta infinita cruza ou toca um círculo.",
  whenNot:
    "É a reta, e não o segmento: para um segmento, mantenha só os pontos que ficam entre `a` e `b`. Só para saber se há cruzamento, compare a distância de `line-distance` com o raio.",
  io: "Entrada: centro `c` e raio `r >= 0` do círculo, e `a`, `b` da reta.\nSaída: 0, 1 ou 2 pontos `Point<double>`, na ordem de `a` para `b`.\nBordas: exige a ≠ b. Há tangência quando a distância difere de `r` por no máximo a tolerância `1e-9 * max(1, r)`.\nEfeitos: nenhum.",
  complexity: { time: "O(1)", memory: "O(1)" },
  example: { title: "Secante, tangente e reta que não toca", code: example },
  visuals: [
    {
      kind: "steps",
      title: "Distância h contra o raio r",
      caption: "Do pé da perpendicular, anda-se √(r² − h²) para cada lado.",
      columns: ["reta", "h (r = 5)", "pontos"],
      rows: [
        { cells: ["y = 3", "3", "(−4,3) e (4,3)"] },
        { cells: ["x = 5", "5", "(5,0)"] },
        { cells: ["x = 6", "6", "nenhum"] },
      ],
    },
  ],
  pitfalls: [
    "tangente dada como 0 ou 2 pontos → arredondamento na tangência → a tolerância decide; ajuste-a à escala das coordenadas",
    "pontos fora do trecho → a entrada define uma reta, e não um segmento → filtre pelo parâmetro entre `a` e `b`",
    "`nan` na saída → `a == b` não define reta → garanta a ≠ b antes de chamar",
  ],
  stress: "geometry/circle-line.cpp",
};
