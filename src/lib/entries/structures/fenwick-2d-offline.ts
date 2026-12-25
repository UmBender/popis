import type { LibraryDraft } from "../../model";
import code from "./fenwick-2d-offline.cpp?raw";
import example from "./fenwick-2d-offline.example.cpp?raw";

export const fenwick2dOffline: LibraryDraft = {
  id: "fenwick-2d-offline",
  group: "structures",
  title: "Fenwick 2D offline",
  archetype: "structure",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-25",
  code,
  when: "Somas de retângulos com atualizações de ponto e coordenadas grandes, conhecendo antes os pontos.",
  whenNot: "Em grade pequena, use `fenwick-2d`, mais curta e sem registrar os pontos.",
  io: "Entrada: no construtor, todos os pontos que serão atualizados; depois `add(x, y, v)`.\nSaída: `sum(x, y)` das coordenadas menores que `x` e `y`, e `sum(x1, y1, x2, y2)` sobre `[x1, x2) × [y1, y2)`.\nBordas: coordenadas até 1e9, negativas ou repetidas; sem pontos, toda soma é 0; atualizar um ponto não registrado é erro de uso.\nEfeitos: `add` acumula; as consultas podem usar quaisquer coordenadas.",
  complexity: { time: "O(n log² n) para construir, O(log² n) por operação", memory: "O(n log n)" },
  example: { title: "Pontos esparsos", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "Nós em x dos pontos (1,10), (5,2), (5,7), (9,4)",
      caption:
        "Cada nó da Fenwick em x guarda ordenados só os y que ele cobre; o segundo cobre x = 1 e x = 5.",
      diagram: {
        type: "memory",
        cells: [{ value: "10" }, { value: "2 7 10" }, { value: "4" }],
        ranges: [
          { from: 0, to: 1, label: "x=1", position: "top", halfOpen: true },
          { from: 0, to: 2, label: "x≤5", position: "bottom", halfOpen: true },
          { from: 2, to: 3, label: "x=9", position: "top", halfOpen: true },
        ],
      },
    },
  ],
  pitfalls: [
    "soma errada sem erro nenhum → `add` num ponto não registrado → passe todos os pontos ao construtor",
    "consulta sem a borda direita → `sum` usa coordenadas estritamente menores → passe `x2 + 1` e `y2 + 1`",
  ],
  stress: "structures/fenwick-2d-offline.cpp",
};
