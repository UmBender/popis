import type { LibraryDraft } from "../../model";
import own from "./polygon-union.cpp?raw";
import example from "./polygon-union.example.cpp?raw";
import { withPoint } from "../with-point";

const code = withPoint(own);

export const polygonUnion: LibraryDraft = {
  id: "polygon-union",
  group: "geometry",
  title: "Área da união de polígonos",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-25",
  code,
  when: "Área coberta por vários polígonos simples que se sobrepõem, convexos ou não.",
  whenNot: "Para retângulos alinhados aos eixos, use `rectangle-union`, que é O(n log n).",
  io: "Entrada: `ps`, polígonos simples de área não nula, em qualquer orientação (a função orienta cada um).\nSaída: a área da união; lista vazia dá 0.\nBordas: arestas coincidentes no mesmo sentido contam uma vez, para o polígono de menor índice; em sentidos opostos se cancelam; polígonos repetidos não somam de novo.\nEfeitos: nenhum.",
  complexity: { time: "O(n² log n) no pior caso", memory: "O(n)" },
  example: { title: "Dois quadrados sobrepostos", code: example },
  visuals: [
    {
      kind: "steps",
      title: "Parte descoberta de cada aresta dos quadrados (0,0)-(4,4) e (2,2)-(6,6)",
      caption:
        "Cada aresta soma sua fração descoberta vezes o produto vetorial; a metade do total é 28.",
      columns: ["polígono", "frações descobertas", "soma"],
      rows: [
        { cells: ["primeiro", "1, 1/2, 1/2, 1", "16"] },
        { cells: ["segundo", "1/2, 1, 1, 1/2", "40"] },
        { cells: ["área", "-", "(16 + 40) / 2 = 28"] },
      ],
    },
  ],
  pitfalls: [
    "área negativa ou errada → a orientação de cada polígono importa na fórmula → deixe a função orientar todos antes de somar",
    "área contada duas vezes → arestas coincidentes ficam descobertas nos dois → dê o trecho só ao menor índice",
    "polígono que se cruza → o teorema supõe polígonos simples → divida em partes simples",
    "lento com muitos vértices → o custo é quadrático → para retângulos alinhados use a varredura",
  ],
  stress: "geometry/polygon-union.cpp",
};
