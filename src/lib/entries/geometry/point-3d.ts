import type { LibraryDraft } from "../../model";
import code from "./point-3d.cpp?raw";
import example from "./point-3d.example.cpp?raw";

export const point3dEntry: LibraryDraft = {
  id: "point-3d",
  group: "geometry",
  title: "Ponto 3D",
  archetype: "math",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-25",
  code,
  when: "Pontos e vetores no espaço: produto escalar e vetorial, normal de um plano, volume de tetraedro e rotação em torno de um eixo.",
  whenNot: "No plano use `point`: o produto vetorial ali é um escalar e as contas são menores.",
  io: "Entrada: `Point3<T>{x, y, z}`, com T inteiro ou real.\nSaída: `dot` e `dist2` em T, `cross` e `normal` em `Point3<T>`, `dist` em `long double`.\nBordas: `unit` e o eixo de `rotate` não podem ser o vetor nulo.\nEfeitos: nenhum. `a.cross(b)` é perpendicular aos dois e segue a regra da mão direita: x vezes y dá z. Em inteiros tudo até `cross` e `dist2` é exato; `unit` e `rotate` só em T real.",
  complexity: { time: "O(1)", memory: "O(1)" },
  example: { title: "Eixos, normal de um plano e rotação", code: example },
  visuals: [
    {
      kind: "steps",
      title: "a = (1,0,0) e b = (0,2,0)",
      caption:
        "O vetorial sai pela mão direita: os dedos vão de a para b e o polegar aponta para +z.",
      columns: ["conta", "resultado", "leitura"],
      rows: [
        { cells: ["a · b", "0", "perpendiculares"] },
        { cells: ["a × b", "(0,0,2)", "área do paralelogramo 2"] },
        { cells: ["b × a", "(0,0,−2)", "sentido oposto"] },
        { cells: ["(a × b) · a", "0", "normal ao plano"] },
      ],
    },
  ],
  pitfalls: [
    "normal apontando para o outro lado → `cross` não comuta → mantenha a ordem da mão direita, anti-horária vista de fora",
    "resultado errado com coordenadas grandes → `cross` é de grau 2 e o misto de grau 3 → até 1e6 em `long long`, acima disso `__int128`",
    "`rotate` ou `unit` devolvem lixo com T inteiro → o resultado é truncado → use-os só em T real",
    "`nan` na saída → vetor nulo em `unit` ou no eixo → teste `dist2()` antes",
  ],
  stress: "geometry/point-3d.cpp",
};
