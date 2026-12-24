import type { LibraryDraft } from "../../model";
import own from "./point-in-polygon.cpp?raw";
import example from "./point-in-polygon.example.cpp?raw";
import { withPoint } from "../with-point";

const code = withPoint(own);

export const pointInPolygon: LibraryDraft = {
  id: "point-in-polygon",
  group: "geometry",
  title: "Ponto em polígono",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "Poucas consultas sobre um polígono simples qualquer, convexo ou não: o ponto está dentro, na borda ou fora?",
  whenNot:
    "Muitas consultas no mesmo polígono: se ele for convexo, faça busca binária nos ângulos, em O(log n).",
  io: "Entrada: `poly`, um polígono simples com os vértices em ordem em qualquer sentido, sem repetir o primeiro no fim, e o ponto `p`.\nSaída: 1 dentro, 0 na borda, −1 fora.\nBordas: a borda é separada do interior; polígono vazio dá −1.\nEfeitos: nenhum.",
  complexity: { time: "O(n) por consulta", memory: "O(1)" },
  example: { title: "Dentro, na borda e fora de um L", code: example },
  visuals: [
    {
      kind: "steps",
      title: "Raio para a direita a partir de (1,2) no L",
      caption: "Uma troca, número ímpar: o ponto está dentro.",
      columns: ["aresta", "y de 2 em [a.y, b.y)?", "p à esquerda?", "estado"],
      rows: [
        { cells: ["(0,0)→(4,0)", "não", "—", "fora"] },
        { cells: ["(4,0)→(4,2)", "não", "—", "fora"] },
        { cells: ["(4,2)→(2,2)", "não", "—", "fora"] },
        { cells: ["(2,2)→(2,4)", "sim", "sim", "dentro"] },
        { cells: ["(2,4)→(0,4)", "não", "—", "dentro"] },
        { cells: ["(0,4)→(0,0)", "sim", "não", "dentro"] },
      ],
    },
  ],
  pitfalls: [
    "paridade errada quando o raio passa por um vértice → as duas arestas contam → use o intervalo semiaberto em y",
    "ponto da borda dado como dentro ou fora → a paridade não vê a borda → teste antes se o ponto está na aresta",
    "resposta sem sentido → o polígono se cruza → a função só vale para polígono simples",
  ],
  stress: "geometry/point-in-polygon.cpp",
};
