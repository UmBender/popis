import type { LibraryDraft } from "../../model";
import own from "./circle-polygon-area.cpp?raw";
import example from "./circle-polygon-area.example.cpp?raw";
import { withPoint } from "../with-point";

const code = withPoint(own);

export const circlePolygonArea: LibraryDraft = {
  id: "circle-polygon-area",
  group: "geometry",
  title: "Área comum com círculo",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "Área que um disco e um polígono simples cobrem ao mesmo tempo: alcance de antena sobre um terreno, mira sobre uma região.",
  whenNot:
    "Para dois círculos, use `circle-circle`; para dois polígonos convexos, corte um pelo outro.",
  io: "Entrada: centro `c`, raio `r >= 0` e os vértices de `poly` em ordem, em qualquer sentido.\nSaída: a área comum, nunca negativa.\nBordas: raio 0 dá 0; o centro pode estar dentro, na borda ou fora; um dentro do outro dá a área do menor.\nEfeitos: nenhum.",
  complexity: { time: "O(n)", memory: "O(1)" },
  example: { title: "Canto, disco dentro e polígono dentro", code: example },
  visuals: [
    {
      kind: "steps",
      title: "Disco de raio 2 no canto (0,0) do quadrado 4×4",
      caption: "A soma com sinal de cada triângulo (c, a, b) cortado pelo disco dá π.",
      columns: ["aresta", "parte dentro", "contribuição"],
      rows: [
        { cells: ["(0,0)→(4,0)", "até (2,0)", "0"] },
        { cells: ["(4,0)→(4,4)", "nenhuma", "setor de 45° = π/2"] },
        { cells: ["(4,4)→(0,4)", "nenhuma", "setor de 45° = π/2"] },
        { cells: ["(0,4)→(0,0)", "a partir de (0,2)", "0"] },
      ],
    },
  ],
  pitfalls: [
    "área errada com o centro fora → somar os pedaços em valor absoluto → cada setor e triângulo entra com sinal e o `abs` é só no fim",
    "setor com ângulo de 180° no nada → o centro cai num vértice e o vetor é nulo → só some o setor de um pedaço que existe",
    "`nan` numa aresta → vértices repetidos zeram o coeficiente de t² → só divida com discriminante positivo",
    "poucas casas certas → raio e distâncias muito grandes perdem precisão em `double` → traga as coordenadas para perto do centro",
  ],
  stress: "geometry/circle-polygon-area.cpp",
};
