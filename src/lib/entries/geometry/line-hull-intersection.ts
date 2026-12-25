import type { LibraryDraft } from "../../model";
import own from "./line-hull-intersection.cpp?raw";
import example from "./line-hull-intersection.example.cpp?raw";
import { withPoint } from "../with-point";

const code = withPoint(own);

export const lineHullIntersection: LibraryDraft = {
  id: "line-hull-intersection",
  group: "geometry",
  title: "Reta contra casco convexo",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-25",
  code,
  when: "Muitas consultas sobre um convexo fixo: o vértice mais distante numa direção, ou onde uma reta o corta.",
  whenNot: "Para uma reta só, o laço O(n) sobre as arestas basta.",
  io: "Entrada: `hull` anti-horário, estritamente convexo, `n ≥ 3`; reta por `a ≠ b`; direção `dir ≠ 0`.\nSaída: `extreme` dá um índice; `intersect` dá cortes `{i, i}` (vértice) ou `{i, i + 1}` (aresta), o de entrada antes do de saída no sentido `a → b`.\nBordas: fora do casco dá `{}`; uma reta que só toca um vértice dá um corte; uma que contém uma aresta dá só essa aresta.\nEfeitos: nenhum.",
  complexity: { time: "O(n) para montar, O(log n) por consulta", memory: "O(n)" },
  example: { title: "Reta atravessando um quadrado", code: example },
  visuals: [
    {
      kind: "steps",
      title: "Retas contra o quadrado (0,0) (4,0) (4,4) (0,4)",
      caption: "O tamanho da resposta e o tipo de cada corte descrevem o caso.",
      columns: ["reta", "caso", "cortes"],
      rows: [
        { cells: ["y = 2, para +x", "atravessa", "{3,0} {1,2}"] },
        { cells: ["y = 0", "contém a aresta", "{0,1}"] },
        { cells: ["x + y = 8", "toca um vértice", "{2,2}"] },
        { cells: ["y = 5", "fora", "vazio"] },
      ],
    },
  ],
  pitfalls: [
    "vértice extremo errado → o polígono tem pontos colineares → monte um casco estritamente convexo com `convexHull`",
    "cortes trocados → a reta é orientada de `a` para `b` → troque `a` e `b` para inverter entrada e saída",
    "segmento tratado como reta → `intersect` corta a reta inteira → confira os lados das pontas do segmento",
    "estouro no produto vetorial → coordenadas grandes demais para `long long` → limite a 1e9",
  ],
  stress: "geometry/line-hull-intersection.cpp",
};
