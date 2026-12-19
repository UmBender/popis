import type { LibraryDraft } from "../../model";
import own from "./convex-hull.cpp?raw";
import point from "./point.cpp?raw";
import example from "./convex-hull.example.cpp?raw";

// the template shown must compile alone, so Point goes first
const code = `${point}\n${own.replace(/^\/\/ SPDX.*\n/, "")}`;

export const convexHull: LibraryDraft = {
  id: "convex-hull",
  group: "geometry",
  title: "Casco convexo",
  archetype: "algorithm",
  origin: "geometry/convex-hull.cpp",
  author: "Gustavo Bender",
  date: "2026-12-19",
  code,
  when: "O menor polígono convexo que contém os pontos: perímetro, diâmetro, pontos extremos.",
  whenNot:
    "Com pontos chegando um a um, use um casco dinâmico; para só o ponto extremo numa direção, um laço simples basta.",
  io: "Entrada: `vector<Point<T>>`, que não é alterado, e `collinear`.\nSaída: índices do casco em sentido anti-horário a partir do menor ponto.\nBordas: vazio dá vazio; pontos repetidos aparecem uma vez; todos alinhados dão as duas pontas.\nEfeitos: nenhum.",
  complexity: { time: "O(n log n)", memory: "O(n)" },
  example: { title: "Cinco pontos, dois dentro ou fora do casco", code: example },
  visuals: [
    {
      kind: "steps",
      title: "Pilha com A(0,0) B(1,2) C(2,1) D(3,3) E(4,0)",
      caption: "Só ficam curvas à esquerda; a volta, da direita para a esquerda, fecha o casco.",
      columns: ["ponto", "o que sai", "pilha"],
      rows: [
        { cells: ["A, B", "nada", "A B"] },
        { cells: ["C", "B (cross -3)", "A C"] },
        { cells: ["D", "nada (cross 3)", "A C D"] },
        { cells: ["E", "D (cross -5), C (cross -4)", "A E"] },
        { cells: ["volta: D C B A", "C (cross -3)", "A E D B"] },
      ],
    },
  ],
  pitfalls: [
    "faltam pontos da borda → pontos alinhados são descartados por padrão → passe `collinear = true`",
    "índices inesperados com pontos repetidos → só a primeira cópia entra → compare pelos pontos, não pelos índices",
  ],
  verify: "https://judge.yosupo.jp/problem/static_convex_hull",
  stress: "geometry/convex-hull.cpp",
};
