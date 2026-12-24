import type { LibraryDraft } from "../../model";
import own from "./hull-diameter.cpp?raw";
import example from "./hull-diameter.example.cpp?raw";
import { withPoint } from "../with-point";

const code = withPoint(own);

export const hullDiameter: LibraryDraft = {
  id: "hull-diameter",
  group: "geometry",
  title: "Diâmetro do casco",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "Os dois pontos mais distantes de um conjunto: eles estão no casco convexo, então calcule o casco e chame a função.",
  whenNot: "Para o par mais próximo, use `closest-pair`: ele não está no casco.",
  io: "Entrada: `hull` convexo, anti-horário, sem vértices colineares, com ao menos um ponto.\nSaída: `{d², i, j}`, a distância ao quadrado e os índices em `hull`, com `i <= j`.\nBordas: 1 ponto dá `{0, 0, 0}`; 2 pontos dão o próprio par; com lados paralelos os dois vértices opostos são testados.\nEfeitos: nenhum.",
  complexity: { time: "O(n)", memory: "O(1)" },
  example: { title: "Diâmetro de um pentágono", code: example },
  visuals: [
    {
      kind: "steps",
      title: "Calipers no pentágono (0,0) (4,0) (6,3) (3,5) (0,3)",
      caption: "O vértice j mais longe da aresta só avança; o maior d² é 45.",
      columns: ["aresta i → i+1", "j mais longe", "melhor d²"],
      rows: [
        { cells: ["0 → 1", "3", "34"] },
        { cells: ["1 → 2", "4", "45"] },
        { cells: ["2 → 3", "0", "45"] },
        { cells: ["3 → 4", "1", "45"] },
        { cells: ["4 → 0", "2", "45"] },
      ],
    },
  ],
  pitfalls: [
    "par errado → os pontos não formam um casco anti-horário → passe pelo `convexHull` antes",
    "par perdido em retângulos → uma aresta paralela tem dois vértices à mesma distância → teste `j` e `j + 1`",
    "estouro do d² → coordenadas até 1e9 não cabem em `int` → use `long long`",
    "distância errada → `d²` é o quadrado → tire a raiz só na saída",
  ],
  stress: "geometry/hull-diameter.cpp",
};
