import type { LibraryDraft } from "../../model";
import code from "./point.cpp?raw";
import example from "./point.example.cpp?raw";

export const point: LibraryDraft = {
  id: "point",
  group: "geometry",
  title: "Ponto, produto vetorial e orientação",
  archetype: "math",
  origin: "geometry/point.cpp",
  author: "Gustavo Bender",
  date: "2026-12-19",
  code,
  when: "Orientação de três pontos, áreas, cascos e interseções em 2D.",
  whenNot: "Para só comparar distâncias, não tire raiz: use `dist2`. Em 3D este tipo não serve.",
  io: "Entrada: coordenadas `x` e `y` de um tipo numérico `T`.\nSaída: `a.cross(b, c)` positivo para curva à esquerda, negativo à direita, zero se alinhados.\nBordas: com inteiros é exato até coordenadas de cerca de 1e9; com ponto flutuante, `sgn` trata `|x| <= EPS` como zero.\nEfeitos: nenhum.",
  complexity: { time: "O(1) por operação", memory: "O(1)" },
  example: { title: "Orientação, produto escalar e distância", code: example },
  visuals: [
    {
      kind: "steps",
      title: "a = (0, 0), b = (4, 0): para onde vira em c",
      columns: ["c", "a.cross(b, c)", "virada"],
      rows: [
        { cells: ["(4, 3)", "12", "esquerda"] },
        { cells: ["(4, -3)", "-12", "direita"] },
        { cells: ["(8, 0)", "0", "alinhados"] },
      ],
    },
  ],
  pitfalls: [
    "sinal errado com coordenadas grandes → o produto estoura `long long` → mantenha coordenadas até 1e9 ou use `__int128`",
    "pontos alinhados dados como curva → arredondamento em ponto flutuante → use inteiros ou compare com `sgn`",
  ],
  stress: "geometry/point.cpp",
};
