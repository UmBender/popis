import type { LibraryDraft } from "../../model";
import own from "./linear-transformation.cpp?raw";
import example from "./linear-transformation.example.cpp?raw";
import { withPoint } from "../with-point";

const code = withPoint(own);

export const linearTransformation: LibraryDraft = {
  id: "linear-transformation",
  group: "geometry",
  title: "Transformação linear",
  archetype: "math",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "Levar um desenho de um referencial a outro conhecendo a imagem de dois pontos: rotação, escala e translação (uma semelhança).",
  whenNot:
    "Não serve com reflexão nem com escalas diferentes por eixo (afim geral pede três pontos); para só girar em torno da origem, use `rotate`.",
  io: "Entrada: `p0`, `p1`, suas imagens `q0`, `q1` e o ponto `r`, do tipo `Point<T>`.\nSaída: a imagem de `r`, em `double`.\nBordas: exige `p0 != p1`; com `q0 == q1` tudo vai para `q0`.\nEfeitos: nenhum.",
  complexity: { time: "O(1)", memory: "O(1)" },
  example: { title: "Girar 90 graus, dobrar e transladar", code: example },
  visuals: [
    {
      kind: "steps",
      title: "Como números complexos",
      caption: "Com p0→q0 e p1→q1: z = (q1−q0)/(p1−p0) e f(r) = q0 + z·(r−p0). Aqui z = 2i.",
      columns: ["r", "r − p0", "z·(r − p0)", "f(r)"],
      rows: [
        { cells: ["(1,0)", "(1,0)", "(0,2)", "(10,12)"] },
        { cells: ["(0,1)", "(0,1)", "(-2,0)", "(8,10)"] },
        { cells: ["(3,2)", "(3,2)", "(-4,6)", "(6,16)"] },
      ],
    },
  ],
  pitfalls: [
    "figura saiu virada → esperava espelhamento, mas a semelhança não faz reflexão → conjugue (troque o sinal de y) antes de transformar",
    "`nan` na saída → os dois pontos de origem coincidem → exija `p0 != p1`",
    "rotação com erro acumulado → ângulo e escala calculados com `atan2` e `sqrt` → divida como número complexo, uma única divisão por |p1−p0|²",
  ],
  stress: "geometry/linear-transformation.cpp",
};
