import type { LibraryDraft } from "../../model";
import own from "./halfplane-intersection.cpp?raw";
import example from "./halfplane-intersection.example.cpp?raw";
import { withPoint } from "../with-point";

const code = withPoint(own);

export const halfplaneIntersection: LibraryDraft = {
  id: "halfplane-intersection",
  group: "geometry",
  title: "Interseção de semiplanos",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-25",
  code,
  when: "Restrições lineares no plano: a região que satisfaz todas, o núcleo de um polígono ou o maior círculo inscrito num convexo, por busca binária no raio.",
  whenNot: "Para um só corte num polígono, use `polygon-cut`.",
  io: "Entrada: `hs`, um par `(p, q)` por semiplano, a reta orientada `p → q` com `p ≠ q`, que guarda o lado esquerdo; `b`, a caixa `[−b, b]²`.\nSaída: o polígono anti-horário em `Point<double>`, sem vértices repetidos nem colineares.\nBordas: a caixa evita que a região fique ilimitada; área zero (ponto ou segmento) volta como vazio; entre paralelas do mesmo sentido fica a mais apertada; paralelas de sentidos opostos sem faixa entre elas esvaziam a região.\nEfeitos: nenhum.",
  complexity: { time: "O(n log n)", memory: "O(n)" },
  example: { title: "Triângulo x ≥ 0, y ≥ 0, x + y ≤ 4", code: example },
  visuals: [
    {
      kind: "steps",
      title: "Deque por ângulo na caixa [−10, 10]²",
      caption: "Cada reta nova tira do fim os cantos que ficaram de fora.",
      columns: ["reta", "sai da deque", "deque"],
      rows: [
        { cells: ["y ≥ 0", "-", "y≥0"] },
        { cells: ["x ≤ 10", "-", "y≥0, x≤10"] },
        { cells: ["x + y ≤ 4", "x≤10", "y≥0, x+y≤4"] },
        { cells: ["y ≤ 10", "-", "y≥0, x+y≤4, y≤10"] },
        { cells: ["x ≥ 0", "y≤10", "y≥0, x+y≤4, x≥0"] },
      ],
    },
  ],
  pitfalls: [
    "região espelhada → o lado guardado é o esquerdo, indo de `p` para `q` → inverta os dois pontos",
    "resposta presa na borda → a caixa `b` é pequena para as interseções → use `b` maior que qualquer vértice esperado",
    "maior círculo inscrito → o raio não é linear na região → faça busca binária no raio, empurrando cada reta para dentro",
    "vértices com erro → coordenadas enormes perdem precisão em `double` → mantenha a entrada inteira e a caixa justa",
  ],
  stress: "geometry/halfplane-intersection.cpp",
};
