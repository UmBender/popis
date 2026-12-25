import type { LibraryDraft } from "../../model";
import own from "./circle-circle.cpp?raw";
import example from "./circle-circle.example.cpp?raw";
import { withPoint } from "../with-point";

const code = withPoint(own);

export const circleCircle: LibraryDraft = {
  id: "circle-circle",
  group: "geometry",
  title: "Círculo com círculo",
  archetype: "math",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "Achar os pontos comuns de duas circunferências, ou a área comum a dois discos.",
  whenNot: "Para a área comum entre um círculo e um polígono, use `circle-polygon-area`.",
  io: "Entrada: centros `c1`, `c2` e raios `r1`, `r2 >= 0`.\nSaída: `circleCircle` dá 0, 1 ou 2 pontos `Point<double>`, o primeiro à esquerda de `c1 → c2`; `circleOverlapArea` dá a área comum.\nBordas: círculos iguais têm infinitos pontos e ficam fora do contrato dos pontos (centros iguais devolvem vazio); a área vale para qualquer par. Tangência, por dentro ou por fora, dá um ponto, com tolerância `1e-9 * max(1, r1, r2)`.\nEfeitos: nenhum.",
  complexity: { time: "O(1)", memory: "O(1)" },
  example: { title: "Cruzados, tangentes, um dentro do outro e separados", code: example },
  visuals: [
    {
      kind: "steps",
      title: "Os casos, com c1 = (0,0) e r1 = 5",
      caption: "O número de pontos sai de comparar a distância d com r1 + r2 e |r1 − r2|.",
      columns: ["c2, r2", "caso", "pontos", "área"],
      rows: [
        { cells: ["(6,0), 5", "cruzados", "2", "22.365"] },
        { cells: ["(10,0), 5", "tangentes por fora", "1", "0"] },
        { cells: ["(2,0), 3", "tangentes por dentro", "1", "9π"] },
        { cells: ["(1,0), 1", "um dentro do outro", "0", "π"] },
        { cells: ["(20,0), 5", "separados", "0", "0"] },
      ],
    },
  ],
  pitfalls: [
    "círculos iguais dão vazio → há infinitos pontos, que não cabem na resposta → compare centro e raio antes",
    "`nan` na área → cosseno um pouco fora de [−1, 1] por arredondamento → limite com `clamp` antes do `acos`",
    "área zero com um disco dentro do outro → só os casos separados foram tratados → se `d <= |r1 − r2|`, a área é a do disco menor",
  ],
  stress: "geometry/circle-circle.cpp",
};
