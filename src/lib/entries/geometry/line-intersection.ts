import type { LibraryDraft } from "../../model";
import own from "./line-intersection.cpp?raw";
import example from "./line-intersection.example.cpp?raw";
import { withPoint } from "../with-point";

const code = withPoint(own);

export const lineIntersection: LibraryDraft = {
  id: "line-intersection",
  group: "geometry",
  title: "Interseção de retas",
  archetype: "math",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "Achar o ponto onde duas retas infinitas se cruzam, ou saber se são paralelas ou a mesma reta.",
  whenNot:
    "Para segmentos, use `segment-intersection`, que respeita as pontas; para só saber se há paralelismo, o produto vetorial das direções basta.",
  io: "Entrada: `a`, `b` de uma reta e `c`, `d` da outra, do tipo `Point<T>`.\nSaída: par (código, ponto): 1 com o ponto, 0 se paralelas, −1 se a mesma reta.\nBordas: exige `a != b` e `c != d`; o ponto só vale com o código 1 e, em geral, não é inteiro.\nEfeitos: nenhum.",
  complexity: { time: "O(1)", memory: "O(1)" },
  example: { title: "Um ponto, paralelas e a mesma reta", code: example },
  visuals: [
    {
      kind: "steps",
      title: "Os três códigos",
      caption:
        "O denominador é o produto vetorial das direções; se é zero, resta ver se c está em ab.",
      columns: ["ab e cd", "denominador", "código", "ponto"],
      rows: [
        { cells: ["(0,0)(2,2) (0,1)(1,0)", "-4", "1", "(0.5,0.5)"] },
        { cells: ["(0,0)(1,1) (0,1)(1,2)", "0", "0", "—"] },
        { cells: ["(0,0)(1,1) (3,3)(5,5)", "0", "-1", "—"] },
      ],
    },
  ],
  pitfalls: [
    "ponto absurdamente longe → retas quase paralelas, com denominador minúsculo → em `double`, ajuste o `EPS` à escala ou mantenha as entradas inteiras",
    "resposta truncada → o ponto foi guardado em inteiros, mas ele não é inteiro em geral → guarde em `double`, como o retorno",
    "cruzamento aceito fora do trecho → retas usadas no lugar de segmentos → use `segment-intersection`",
  ],
  stress: "geometry/line-intersection.cpp",
};
