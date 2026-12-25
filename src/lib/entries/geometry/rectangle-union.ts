import type { LibraryDraft } from "../../model";
import own from "./rectangle-union.cpp?raw";
import example from "./rectangle-union.example.cpp?raw";
import { withPoint } from "../with-point";

const code = withPoint(own);

export const rectangleUnion: LibraryDraft = {
  id: "rectangle-union",
  group: "geometry",
  title: "Área da união de retângulos",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-25",
  code,
  when: "A área coberta por muitos retângulos de lados paralelos aos eixos, sem contar duas vezes as sobreposições.",
  whenNot:
    "Para polígonos quaisquer use `polygon-union`; com poucas coordenadas pequenas, pintar a grade é mais simples.",
  io: "Entrada: pares `{(x1, y1), (x2, y2)}` de `Point<T>` inteiros, cada um o retângulo [x1, x2) × [y1, y2); não são alterados.\nSaída: a área da união em `__int128`.\nBordas: retângulo vazio (x1 ≥ x2 ou y1 ≥ y2) vale 0; repetidos, contidos e encostados contam uma vez; lista vazia dá 0; |coordenada| até 1e18.\nEfeitos: nenhum. A varredura usa uma segment tree com contagem de cobertura, sem `push`: toda remoção desfaz os mesmos nós da inserção.",
  complexity: { time: "O(n log n)", memory: "O(n)" },
  example: { title: "Dois retângulos, um vazio e um repetido", code: example },
  visuals: [
    {
      kind: "steps",
      title: "Varredura em x de [0,4)×[0,3) e [2,6)×[1,5)",
      caption: "Entre dois eventos, a área é o comprimento coberto em y vezes a largura.",
      columns: ["trecho de x", "coberto em y", "área acumulada"],
      rows: [
        { cells: ["0 a 2", "[0,3) = 3", "6"] },
        { cells: ["2 a 4", "[0,5) = 5", "16"] },
        { cells: ["4 a 6", "[1,5) = 4", "24"] },
      ],
    },
  ],
  pitfalls: [
    "área errada com coordenadas grandes → o produto estoura o `long long` → guarde a área em `__int128`",
    "quer empurrar a cobertura para os filhos → cada nó já guarda quantos o cobrem inteiro → não precisa de `push`",
    "área errada com retângulo invertido → ele entra com largura negativa → descarte os retângulos vazios antes",
    "cobertura negativa → remover um trecho diferente do inserido → remova com o mesmo [y1, y2) da entrada",
  ],
  stress: "geometry/rectangle-union.cpp",
};
