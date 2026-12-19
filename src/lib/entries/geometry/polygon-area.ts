import type { LibraryDraft } from "../../model";
import own from "./polygon-area.cpp?raw";
import point from "./point.cpp?raw";
import example from "./polygon-area.example.cpp?raw";

// the template shown must compile alone, so Point goes first
const code = `${point}\n${own.replace(/^\/\/ SPDX.*\n/, "")}`;

export const polygonArea: LibraryDraft = {
  id: "polygon-area",
  group: "geometry",
  title: "Área de polígono",
  archetype: "math",
  origin: "geometry/polygon-area.cpp",
  author: "Gustavo Bender",
  date: "2026-12-19",
  code,
  when: "Área ou orientação de um polígono simples dado pelos vértices em ordem.",
  whenNot:
    "Polígono que se cruza dá áreas que se cancelam; para uma nuvem de pontos, calcule antes o casco convexo.",
  io: "Entrada: vértices em ordem, sem repetir o primeiro no fim.\nSaída: o dobro da área com sinal, positivo no sentido anti-horário.\nBordas: menos de 3 vértices dá 0.\nEfeitos: nenhum.",
  complexity: { time: "O(n)", memory: "O(1)" },
  example: { title: "Triângulo nos dois sentidos", code: example },
  visuals: [
    {
      kind: "steps",
      title: "Cadarço em (1,1) (5,1) (3,4)",
      caption: "O total 12 é o dobro da área 6.",
      columns: ["aresta", "p[i].cross(p[i+1])", "soma"],
      rows: [
        { cells: ["(1,1) → (5,1)", "-4", "-4"] },
        { cells: ["(5,1) → (3,4)", "17", "13"] },
        { cells: ["(3,4) → (1,1)", "-1", "12"] },
      ],
    },
  ],
  pitfalls: [
    "área com o dobro do valor → a função devolve `2A` → divida por 2 só na saída",
    "área negativa → vértices em sentido horário → use `abs` quando a orientação não importa",
  ],
  stress: "geometry/polygon-area.cpp",
};
