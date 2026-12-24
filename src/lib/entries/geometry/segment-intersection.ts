import type { LibraryDraft } from "../../model";
import own from "./segment-intersection.cpp?raw";
import example from "./segment-intersection.example.cpp?raw";
import { withPoint } from "../with-point";

const code = withPoint(own);

export const segmentIntersection: LibraryDraft = {
  id: "segment-intersection",
  group: "geometry",
  title: "Interseção de segmentos",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "Saber se dois segmentos se encontram (cruzam, tocam ou se sobrepõem) e em quais pontos.",
  whenNot:
    "Para retas infinitas, resolva o sistema direto; para achar pares que se cruzam entre muitos segmentos, use uma varredura.",
  io: "Entrada: as pontas `a`, `b` de um segmento e `c`, `d` do outro, do tipo `Point<T>`.\nSaída: `segmentsIntersect` dá verdadeiro ou falso, exato em inteiros; `segmentIntersection` dá nenhum ponto, um ponto ou as duas pontas do trecho comum, em `double`.\nBordas: as pontas contam; colineares podem dividir um trecho ou só uma ponta; segmento degenerado (`a == b`) vale como um ponto.\nEfeitos: nenhum.",
  complexity: { time: "O(1)", memory: "O(1)" },
  example: { title: "Cruzam, tocam, sobrepõem e não se encontram", code: example },
  visuals: [
    {
      kind: "steps",
      title: "Quatro casos",
      caption: "Sinais opostos dos dois lados é cruzamento; senão, só uma ponta sobre o outro.",
      columns: ["ab e cd", "o que decide", "pontos"],
      rows: [
        { cells: ["(0,0)(4,4) (0,4)(4,0)", "c, d: + −; a, b: − +", "(2,2)"] },
        { cells: ["(0,0)(4,0) (2,0)(2,3)", "c está em ab", "(2,0)"] },
        { cells: ["(0,0)(3,0) (2,0)(5,0)", "b em cd, c em ab", "(2,0) (3,0)"] },
        { cells: ["(0,0)(1,0) (2,0)(3,0)", "nenhuma ponta no outro", "nenhum"] },
      ],
    },
  ],
  pitfalls: [
    "colineares separados dados como cruzando → os quatro produtos são zero → confira também se a ponta está entre as outras duas",
    "resposta errada com coordenadas grandes → o produto vetorial estoura → use `long long` com |coordenada| até 1e9",
    "toque em um ponto perdido → só o cruzamento estrito foi testado → teste as quatro pontas",
  ],
  stress: "geometry/segment-intersection.cpp",
};
