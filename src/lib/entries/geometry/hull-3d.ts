import type { LibraryDraft } from "../../model";
import own from "./hull-3d.cpp?raw";
import example from "./hull-3d.example.cpp?raw";
import { withPoint3 } from "../with-point-3d";

const code = withPoint3(own);

export const hull3dEntry: LibraryDraft = {
  id: "hull-3d",
  group: "geometry",
  title: "Casco convexo 3D",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-25",
  code,
  when: "Menor poliedro convexo que contém pontos no espaço: volume, área da superfície, faces de apoio ou ponto mais distante numa direção, com n até alguns milhares.",
  whenNot:
    "No plano use `convex-hull`. Para n na casa de 1e5 é preciso um casco 3D O(n log n), e esta versão estoura tempo e memória.",
  io: "Entrada: `vector<Point3<T>>` com T inteiro, que não é alterado; |coordenada| até 1e9.\nSaída: as faces triangulares, por índice, anti-horárias vistas de fora, em qualquer ordem.\nBordas: todos os pontos coplanares, ou n < 4, devolve vazio; pontos repetidos e interiores são ignorados.\nEfeitos: nenhum. Pontos coplanares na mesma face viram vários triângulos, e um ponto sobre uma face pode aparecer como vértice.",
  complexity: { time: "O(n²)", memory: "O(n²)" },
  example: { title: "Cubo com um ponto dentro e um repetido", code: example },
  visuals: [
    {
      kind: "steps",
      title: "Um ponto p entra num tetraedro abcd, fora da face abc",
      caption:
        "Somem as faces que veem p. Cada aresta do horizonte, que separa uma face visível de uma escondida, ganha uma face até p.",
      columns: ["passo", "faces", "arestas do horizonte"],
      rows: [
        { cells: ["início", "abc adb bdc cda", "—"] },
        { cells: ["visíveis de p", "abc", "ab bc ca"] },
        { cells: ["remove", "adb bdc cda", "ab bc ca"] },
        { cells: ["liga a p", "adb bdc cda abp bcp cap", "—"] },
      ],
    },
  ],
  pitfalls: [
    "resposta vazia → todos no mesmo plano: não há quatro pontos não coplanares → trate o caso com `convex-hull` no plano",
    "mais faces do que o esperado → coplanares na mesma face viram vários triângulos → agrupe pela normal reduzida se precisar das faces de verdade",
    "faces erradas com coordenadas acima de 5e5 → o produto misto estoura o `long long` sem `__int128` → mantenha os predicados em `__int128`",
    "laço que assume pontos distintos → os repetidos entram uma vez só → conte os vértices pelas faces, não por `ps`",
  ],
  stress: "geometry/hull-3d.cpp",
};
