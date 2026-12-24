import type { LibraryDraft } from "../../model";
import own from "./closest-pair.cpp?raw";
import example from "./closest-pair.example.cpp?raw";
import { withPoint } from "../with-point";

const code = withPoint(own);

export const closestPair: LibraryDraft = {
  id: "closest-pair",
  group: "geometry",
  title: "Par de pontos mais próximo",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "A menor distância entre dois pontos de um conjunto grande, quando testar todos os pares é lento.",
  whenNot:
    "Com poucos milhares de pontos, o laço duplo basta; para o par mais distante, use o casco convexo.",
  io: "Entrada: `vector<Point<T>>` de coordenadas inteiras, que não é alterado, com pelo menos 2 pontos.\nSaída: a menor distância ao quadrado em `long long` e os dois índices, o menor primeiro.\nBordas: pontos repetidos dão 0; |coordenada| até 1e9 para o quadrado caber; com menos de 2 pontos, índices −1.\nEfeitos: nenhum.",
  complexity: { time: "O(n log n)", memory: "O(n)" },
  example: { title: "Cinco pontos e depois um repetido", code: example },
  visuals: [
    {
      kind: "steps",
      title: "Varredura em (0,0) (2,6) (5,1) (6,3) (9,0)",
      caption:
        "Só ficam na faixa os pontos a até d em x; d é a melhor distância, arredondada acima.",
      columns: ["ponto", "d", "na faixa", "melhor d² (par)"],
      rows: [
        { cells: ["0: (0,0)", "—", "nada", "—"] },
        { cells: ["1: (2,6)", "∞", "0", "40 (0,1)"] },
        { cells: ["2: (5,1)", "7", "0 1", "26 (0,2)"] },
        { cells: ["3: (6,3)", "6", "0 1 2", "5 (2,3)"] },
        { cells: ["4: (9,0)", "3", "3", "5 (2,3)"] },
      ],
    },
  ],
  pitfalls: [
    "distância negativa ou errada → o quadrado estoura o `long long` → mantenha |coordenada| até 1e9",
    "lento com muitos pontos repetidos → a faixa junta todas as cópias → pare quando a distância chegar a 0",
    "perde o par por erro de arredondamento → a raiz truncada encurta a faixa → some 1 antes de cortar",
  ],
  stress: "geometry/closest-pair.cpp",
};
