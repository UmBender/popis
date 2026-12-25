import type { LibraryDraft } from "../../model";
import own from "./circumcircle.cpp?raw";
import example from "./circumcircle.example.cpp?raw";
import { withPoint } from "../with-point";

const code = withPoint(own);

export const circumcircle: LibraryDraft = {
  id: "circumcircle",
  group: "geometry",
  title: "Circuncírculo",
  archetype: "math",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "Achar o círculo que passa pelos três vértices de um triângulo: o ponto à mesma distância de três pontos.",
  whenNot:
    "Para o menor círculo que cobre os três pontos, use `enclosing-circle`: num triângulo obtuso o circuncírculo é maior que o necessário.",
  io: "Entrada: os vértices `a`, `b`, `c`, do tipo `Point<T>`.\nSaída: `circumcenter` devolve o centro e `circumradius` o raio, em `double`.\nBordas: pontos colineares são erro de uso, pois não há círculo (a divisão é por zero). No triângulo obtuso o centro fica fora dele.\nEfeitos: nenhum.",
  complexity: { time: "O(1)", memory: "O(1)" },
  example: { title: "Triângulo retângulo, acutângulo e obtusângulo", code: example },
  visuals: [
    {
      kind: "steps",
      title: "Onde cai o centro",
      caption: "As contas saem com `a` na origem, o que reduz o arredondamento.",
      columns: ["vértices", "ângulos", "centro", "raio"],
      rows: [
        { cells: ["(0,0) (4,0) (0,6)", "reto em a", "(2,3), na hipotenusa", "3.606"] },
        { cells: ["(0,0) (4,0) (2,4)", "agudos", "(2,1.5), dentro", "2.5"] },
        { cells: ["(0,0) (8,0) (4,2)", "um obtuso", "(4,−3), fora", "5"] },
      ],
    },
  ],
  pitfalls: [
    "centro `inf` ou `nan` → pontos colineares, sem circuncírculo → teste `a.cross(b, c) != 0` antes de chamar",
    "centro longe do triângulo → triângulo obtuso, que tem o centro fora → é a resposta certa; para cobrir os pontos use `enclosing-circle`",
    "raio com poucos dígitos corretos → perda de precisão em triângulo fino, com vértices quase colineares → use coordenadas inteiras e compare com tolerância relativa",
  ],
  stress: "geometry/circumcircle.cpp",
};
