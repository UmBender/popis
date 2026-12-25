import type { LibraryDraft } from "../../model";
import own from "./line-projection.cpp?raw";
import example from "./line-projection.example.cpp?raw";
import { withPoint } from "../with-point";

const code = withPoint(own);

export const lineProjection: LibraryDraft = {
  id: "line-projection",
  group: "geometry",
  title: "Projeção e reflexão",
  archetype: "math",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "Achar o ponto da reta mais próximo de `p` (o pé da perpendicular) ou o espelhamento de `p` na reta.",
  whenNot:
    "Para só a distância, use `line-distance`; para o ponto mais próximo de um segmento, limite antes o parâmetro às pontas.",
  io: "Entrada: `a`, `b` da reta e o ponto `p`, do tipo `Point<T>`.\nSaída: `project` dá o pé e `reflect` o espelho, em `double`.\nBordas: exige `a != b`; a projeção pode cair fora do segmento `ab`, pois a conta é na reta.\nEfeitos: nenhum.",
  complexity: { time: "O(1)", memory: "O(1)" },
  example: { title: "Pé e espelho de três pontos", code: example },
  visuals: [
    {
      kind: "steps",
      title: "Do ponto ao espelho",
      caption:
        "Reta por (0,0) e (2,2): t = (p−a)·(b−a) / |b−a|², pé = a + t(b−a), espelho = 2·pé − p.",
      columns: ["p", "t", "pé", "espelho"],
      rows: [
        { cells: ["(2,0)", "1/2", "(1,1)", "(0,2)"] },
        { cells: ["(5,7)", "3", "(6,6)", "(7,5)"] },
        { cells: ["(3,3)", "3/2", "(3,3)", "(3,3)"] },
      ],
    },
  ],
  pitfalls: [
    "pé errado em um segmento curto → a projeção caiu fora do segmento e foi usada assim mesmo → confira o sinal dos produtos escalares nas duas pontas",
    "`nan` na saída → `a == b` não define reta → exige `a != b`: trate o par repetido antes",
    "erro que cresce a cada passo → a direção foi normalizada antes das contas → faça a única divisão no fim, por `dist2`",
  ],
  stress: "geometry/line-projection.cpp",
};
