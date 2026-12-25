import type { LibraryDraft } from "../../model";
import own from "./spherical-distance.cpp?raw";
import example from "./spherical-distance.example.cpp?raw";
import { withPoint3 } from "../with-point-3d";

const code = withPoint3(own);

export const sphericalDistanceEntry: LibraryDraft = {
  id: "spherical-distance",
  group: "geometry",
  title: "Distância na esfera",
  archetype: "math",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-25",
  code,
  when: "Caminho mais curto pela superfície de uma esfera entre pontos dados por latitude e longitude: cidades, voos, planetas.",
  whenNot:
    "Se o caminho pode atravessar a esfera, o que se pede é a corda, outra distância: `2r·sin(d / 2r)`, ou o `dist()` entre os pontos 3D.",
  io: "Entrada: latitude e longitude dos dois pontos em radianos, e o raio r.\nSaída: o comprimento do menor arco de círculo máximo, em `long double`, entre 0 e πr.\nBordas: pontos iguais dão 0, antípodas dão πr, e a longitude pode dar a volta.\nEfeitos: nenhum. O enunciado costuma dar graus: converta para radianos com `graus * acos(-1.0L) / 180`.",
  complexity: { time: "O(1)", memory: "O(1)" },
  example: { title: "Na Terra: equador, polos e um paralelo", code: example },
  visuals: [
    {
      kind: "steps",
      title: "Latitude 60° nos meridianos 0° e 180°",
      caption:
        "O ângulo central é o que separa os dois vetores unitários; o arco passa pelo polo, não pelo paralelo.",
      columns: ["passo", "valor"],
      rows: [
        { cells: ["vetor 1", "(0,5, 0, 0,866)"] },
        { cells: ["vetor 2", "(−0,5, 0, 0,866)"] },
        { cells: ["|a × b| e a · b", "0,866 e 0,5"] },
        { cells: ["ângulo", "60° = π/3"] },
        { cells: ["distância", "r · π/3"] },
      ],
    },
  ],
  pitfalls: [
    "resposta absurda → o enunciado dá graus e as funções trigonométricas esperam radianos → converta antes",
    "erro grande em pontos próximos ou opostos → o `acos` do produto escalar perde precisão perto de ±1 → use `atan2` do vetorial e do escalar, como aqui",
    "distância menor que a esperada → a corda atravessa a esfera → meça o arco, `r` vezes o ângulo",
    "latitude e longitude trocadas → cada formato de entrada tem sua ordem → confira com um par de polos",
  ],
  stress: "geometry/spherical-distance.cpp",
};
