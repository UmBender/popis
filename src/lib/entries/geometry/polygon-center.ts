import type { LibraryDraft } from "../../model";
import own from "./polygon-center.cpp?raw";
import example from "./polygon-center.example.cpp?raw";
import { withPoint } from "../with-point";

const code = withPoint(own);

export const polygonCenter: LibraryDraft = {
  id: "polygon-center",
  group: "geometry",
  title: "Centroide de polígono",
  archetype: "math",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "Centro de massa de uma placa poligonal de densidade uniforme: ponto de equilíbrio ou centro de rotação.",
  whenNot:
    "Se o peso está só nos vértices, a resposta é a média dos vértices; se está só nas arestas, pondere o meio de cada aresta pelo comprimento.",
  io: "Entrada: vértices de um polígono simples em ordem, em qualquer sentido, sem repetir o primeiro no fim.\nSaída: o centroide, em `double`.\nBordas: área zero (menos de 3 vértices ou todos alinhados) é erro de uso e não tem resposta.\nEfeitos: nenhum.",
  complexity: { time: "O(n)", memory: "O(1)" },
  example: { title: "Um L nos dois sentidos", code: example },
  visuals: [
    {
      kind: "steps",
      title: "Leque em (0,0) no L",
      caption: "Cada triângulo pesa o seu cross; o centroide é soma / (3 · 14) = (19/14, 19/14).",
      columns: ["triângulo com (0,0)", "peso w", "(u + v) · w"],
      rows: [
        { cells: ["(4,0), (4,1)", "4", "(32, 4)"] },
        { cells: ["(4,1), (1,1)", "3", "(15, 6)"] },
        { cells: ["(1,1), (1,4)", "3", "(6, 15)"] },
        { cells: ["(1,4), (0,4)", "4", "(4, 32)"] },
      ],
    },
  ],
  pitfalls: [
    "resposta deslocada → usou a média dos vértices, que não é o centro de massa → pondere cada triângulo pela área com sinal",
    "`nan` ou `inf` → área zero → trate o segmento ou o ponto antes de chamar",
    "erro grande com polígono pequeno longe da origem → os produtos de coordenadas grandes se cancelam → calcule em relação a um vértice, como a função faz",
    "trocar o sentido e usar `abs` na área → o sinal da soma e o da área se cancelam → não use `abs`",
  ],
  stress: "geometry/polygon-center.cpp",
};
