import type { LibraryDraft } from "../../model";
import own from "./line-distance.cpp?raw";
import example from "./line-distance.example.cpp?raw";
import segment from "./segment-intersection.cpp?raw";
import { withPoint } from "../with-point";

const code = withPoint(`${segment}\n${own.replace(/^\/\/ SPDX.*\n/, "")}`);

export const lineDistance: LibraryDraft = {
  id: "line-distance",
  group: "geometry",
  title: "Distância a reta e segmento",
  archetype: "math",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "Medir quão longe um ponto está de uma reta ou de um segmento, a distância entre dois segmentos, ou de que lado da reta o ponto cai.",
  whenNot:
    "Para comparar distâncias entre pontos inteiros, compare os quadrados (`dist2`), sem raiz; para saber só o lado, com inteiros, o sinal de `cross` basta.",
  io: "Entrada: pontos `Point<T>`; `a`, `b` definem a reta ou o segmento, `c`, `d` o outro segmento.\nSaída: distâncias em `double`; `lineDistance` é positiva à esquerda de `a → b`; `sideOf` dá −1, 0 ou 1.\nBordas: a reta exige `a != b`; `segmentDistance` e `segmentsDistance` aceitam `a == b`, que vale como um ponto.\nEfeitos: nenhum.",
  complexity: { time: "O(1)", memory: "O(1)" },
  example: { title: "Reta contra segmento, dois segmentos e o lado", code: example },
  visuals: [
    {
      kind: "steps",
      title: "Qual é o ponto mais próximo",
      caption: "Segmento ab = (0,0)(4,0): o produto escalar diz se o pé cai dentro.",
      columns: ["p", "onde cai o pé", "distância ao segmento", "à reta"],
      rows: [
        { cells: ["(7,4)", "depois de b", "|pb| = 5", "4"] },
        { cells: ["(-3,4)", "antes de a", "|pa| = 5", "4"] },
        { cells: ["(2,-2)", "dentro", "2", "-2"] },
      ],
    },
  ],
  pitfalls: [
    "distância errada além das pontas → a reta foi usada onde era segmento → use `segmentDistance`, que testa as duas pontas antes",
    "`nan` na resposta → `lineDistance` ou `sideOf` com `a == b` → trate o par repetido como ponto, com `segmentDistance`",
    "ponto alinhado dado como fora da reta → a tolerância foi aplicada ao produto vetorial, que cresce com |ab| → `eps` é em distância: `sideOf` divide antes de comparar",
  ],
  stress: "geometry/line-distance.cpp",
};
