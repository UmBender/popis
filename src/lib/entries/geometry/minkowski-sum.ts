import type { LibraryDraft } from "../../model";
import own from "./minkowski-sum.cpp?raw";
import example from "./minkowski-sum.example.cpp?raw";
import { withPoint } from "../with-point";

const code = withPoint(own);

export const minkowskiSum: LibraryDraft = {
  id: "minkowski-sum",
  group: "geometry",
  title: "Soma de Minkowski",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-25",
  code,
  when: "Todas as somas a + b de dois convexos: colisão de formas com translação e distância entre convexos pela diferença, a soma de `a` com `−b` (a distância da origem ao resultado).",
  whenNot:
    "Polígonos não convexos: a soma deles não é a mistura das arestas; divida em convexos antes.",
  io: "Entrada: `a` e `b` anti-horários e estritamente convexos, a partir de qualquer vértice; `long long` com coordenadas até 5e8.\nSaída: o polígono soma, anti-horário a partir do menor ponto (`x`, depois `y`), sem vértices colineares.\nBordas: um ponto só translada o outro; dois vértices são um segmento; arestas paralelas se juntam numa; um operando vazio dá vazio.\nEfeitos: nenhum.",
  complexity: { time: "O(n + m)", memory: "O(n + m)" },
  example: { title: "Triângulo mais quadrado", code: example },
  visuals: [
    {
      kind: "steps",
      title: "Arestas do triângulo (0,0) (2,0) (0,2) e do quadrado unitário",
      caption: "Sai sempre a aresta de menor ângulo; paralelas saem juntas.",
      columns: ["aresta do triângulo", "aresta do quadrado", "ponto"],
      rows: [
        { cells: ["(2,0)", "(1,0)", "(3,0)"] },
        { cells: ["-", "(0,1)", "(3,1)"] },
        { cells: ["(−2,2)", "-", "(1,3)"] },
        { cells: ["-", "(−1,0)", "(0,3)"] },
        { cells: ["(0,−2)", "(0,−1)", "(0,0)"] },
      ],
    },
  ],
  pitfalls: [
    "soma torta → a mistura não começa no menor vértice dos dois → gire cada polígono até ele",
    "vértices colineares → arestas paralelas saíram uma de cada vez → avance as duas quando o produto vetorial é zero",
    "resultado errado em horário → a ordem dos ângulos se inverte → passe os dois em anti-horário",
    "distância entre convexos → somar `a` e `b` não serve → some `a` com os pontos de `b` negados",
  ],
  stress: "geometry/minkowski-sum.cpp",
};
