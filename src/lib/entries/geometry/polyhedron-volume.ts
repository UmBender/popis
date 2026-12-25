import type { LibraryDraft } from "../../model";
import own from "./polyhedron-volume.cpp?raw";
import example from "./polyhedron-volume.example.cpp?raw";
import { withPoint3 } from "../with-point-3d";

const code = withPoint3(own);

export const polyhedronVolumeEntry: LibraryDraft = {
  id: "polyhedron-volume",
  group: "geometry",
  title: "Volume de poliedro",
  archetype: "math",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-25",
  code,
  when: "Volume de um sólido dado pelas faces triangulares, por exemplo o casco 3D, ou conferência da orientação das faces.",
  whenNot:
    "Para área no plano use a fórmula do cadarço de `point`/`convex-hull`; faces com mais de três vértices precisam ser trianguladas antes.",
  io: "Entrada: `vector<Point3<T>>` e `vector<array<int, 3>>` com os índices de cada face, anti-horária vista de fora.\nSaída: `polyhedronVolume` dá o volume com sinal em `long double`; `volume6` dá seis vezes ele, em `__int128` para T inteiro.\nBordas: sem faces o volume é 0; a superfície precisa ser fechada.\nEfeitos: nenhum. A orientação tem de ser coerente em todas as faces: com todas invertidas o sinal troca. A origem pode ficar fora do sólido, porque os tetraedros de fora se cancelam. Com inteiros `volume6` é exato.",
  complexity: { time: "O(f)", memory: "O(1)" },
  example: { title: "Um tetraedro longe da origem", code: example },
  visuals: [
    {
      kind: "steps",
      title: "Tetraedro de catetos 2, 3 e 4",
      caption:
        "Cada face forma um tetraedro com o ponto ps[0]; a soma dos produtos mistos é seis vezes o volume.",
      columns: ["face", "misto", "soma"],
      rows: [
        { cells: ["0 2 1", "0", "0"] },
        { cells: ["0 1 3", "0", "0"] },
        { cells: ["0 3 2", "0", "0"] },
        { cells: ["1 2 3", "24", "24 = 6 · 4"] },
      ],
    },
  ],
  pitfalls: [
    "volume menor que o esperado → uma face com a ordem trocada cancela parte da soma → confira a orientação coerente: cada aresta aparece uma vez em cada sentido",
    "volume negativo → faces orientadas para dentro → inverta a ordem ou use o módulo",
    "divisão inteira corta a fração → o volume é `volume6 / 6` → compare em `volume6`, sem dividir",
    "estouro com coordenadas grandes → o produto misto é de grau 3 → `__int128` aguenta até 1e12 por coordenada",
  ],
  stress: "geometry/polyhedron-volume.cpp",
};
