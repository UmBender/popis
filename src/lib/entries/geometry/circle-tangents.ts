import type { LibraryDraft } from "../../model";
import own from "./circle-tangents.cpp?raw";
import example from "./circle-tangents.example.cpp?raw";
import { withPoint } from "../with-point";

const code = withPoint(own);

export const circleTangents: LibraryDraft = {
  id: "circle-tangents",
  group: "geometry",
  title: "Tangentes comuns",
  archetype: "math",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "Achar as retas que tocam dois círculos, como em correias e caminhos que contornam discos; com `r2 = 0`, as tangentes por um ponto.",
  whenNot: "Para onde os círculos se cruzam, use `circle-circle`.",
  io: "Entrada: centros `c1`, `c2`, raios `r1`, `r2 >= 0` e `inner`: falso pede as externas, verdadeiro as internas.\nSaída: 0, 1 ou 2 pares (ponto no círculo 1, ponto no círculo 2), em `double`.\nBordas: centros iguais não têm tangente (vazio). Se os círculos se tocam, sai um par com os dois pontos iguais, e a tangente é perpendicular a `c1 c2`.\nEfeitos: nenhum.",
  complexity: { time: "O(1)", memory: "O(1)" },
  example: { title: "Externas, internas, círculos que se tocam e um ponto", code: example },
  visuals: [
    {
      kind: "steps",
      title: "Quantas tangentes, por distância d",
      caption: "As externas passam com os centros do mesmo lado; as internas, entre eles.",
      columns: ["posição", "externas", "internas"],
      rows: [
        { cells: ["separados, d > r1 + r2", "2", "2"] },
        { cells: ["tocam por fora, d = r1 + r2", "2", "1"] },
        { cells: ["cruzados", "2", "0"] },
        { cells: ["tocam por dentro, d = |r1 − r2|", "1", "0"] },
        { cells: ["um dentro do outro", "0", "0"] },
      ],
    },
  ],
  pitfalls: [
    "só um ponto por reta → círculos que se tocam dão dois pontos iguais → monte a reta pela perpendicular a `c1 c2`",
    "tangentes repetidas por um ponto → com `r2 = 0`, externas e internas são as mesmas → peça só um dos dois valores de `inner`",
    "resposta vazia com círculos iguais → centros iguais não têm tangente definida → trate o caso antes",
  ],
  stress: "geometry/circle-tangents.cpp",
};
