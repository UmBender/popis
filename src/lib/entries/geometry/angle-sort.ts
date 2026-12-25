import type { LibraryDraft } from "../../model";
import own from "./angle-sort.cpp?raw";
import example from "./angle-sort.example.cpp?raw";
import { withPoint } from "../with-point";

const code = withPoint(own);

export const angleSort: LibraryDraft = {
  id: "angle-sort",
  group: "geometry",
  title: "Ordenação por ângulo",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "Percorrer pontos ou direções em sentido anti-horário em torno de um centro, sem erro de arredondamento; é a base de varreduras circulares com dois ponteiros.",
  whenNot:
    "Com coordenadas reais, `atan2` basta; para só o fecho convexo, ordene por `x` e use `convex-hull`.",
  io: "Entrada: vetor de `Point<T>` inteiro (subtraia o centro antes).\nSaída: `angleSort` reordena por ângulo em (−π, π]; `angleLess` é o comparador estrito.\nBordas: o vetor zero conta como ângulo 0 e vem antes dos de ângulo 0; vetores de mesma direção empatam e mantêm a ordem da entrada.\nEfeitos: altera o vetor recebido.",
  complexity: { time: "O(n log n)", memory: "O(n)" },
  example: { title: "Oito direções, com o zero", code: example },
  visuals: [
    {
      kind: "steps",
      title: "Classes antes do cruzamento",
      caption: "Primeiro a metade do plano, depois o produto vetorial dentro dela.",
      columns: ["classe", "vetores", "ordem interna"],
      rows: [
        { cells: ["y < 0", "(-1,-1) (0,-1)", "cross > 0"] },
        { cells: ["zero", "(0,0)", "—"] },
        { cells: ["ângulo em [0, π)", "(1,0) (2,2) (1,1) (0,1)", "cross > 0"] },
        { cells: ["ângulo π", "(-1,0)", "—"] },
      ],
    },
  ],
  pitfalls: [
    "comparador não transitivo e ordem embaralhada → só o produto vetorial foi usado, e ele dá voltas → separe a metade do plano antes do produto vetorial",
    "vetor zero empata com todos → o cruzamento dele é sempre 0 → dê ao vetor zero uma classe própria",
    "pontos colineares contados duas vezes na varredura circular → vetores de mesma direção ficam juntos → agrupe os empates e avance os dois ponteiros por grupo, duplicando a lista para dar a volta",
  ],
  stress: "geometry/angle-sort.cpp",
};
