import type { LibraryDraft } from "../../model";
import own from "./point-in-convex.cpp?raw";
import example from "./point-in-convex.example.cpp?raw";
import { withPoint } from "../with-point";

const code = withPoint(own);

export const pointInConvex: LibraryDraft = {
  id: "point-in-convex",
  group: "geometry",
  title: "Ponto em polígono convexo",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "Muitas consultas de dentro, borda ou fora sobre o mesmo polígono convexo, como o que sai do casco convexo.",
  whenNot:
    "Polígono não convexo: use `point-in-polygon`, que é O(n) e vale para qualquer polígono simples.",
  io: "Entrada: `poly` estritamente convexo, anti-horário, sem vértices colineares, e o ponto `p`.\nSaída: 1 dentro, 0 na borda, −1 fora.\nBordas: polígono vazio dá −1; com 1 ou 2 vértices é o ponto ou o segmento, 0 sobre ele e −1 fora.\nEfeitos: nenhum.",
  complexity: { time: "O(log n) por consulta", memory: "O(1)" },
  example: { title: "Dentro, na borda e fora de um hexágono", code: example },
  visuals: [
    {
      kind: "steps",
      title: "Leque em (2,0), p = (3,2)",
      caption: "A busca acha as duas arestas do leque que cercam p e testa a aresta oposta.",
      columns: ["passo", "raios", "resultado"],
      rows: [
        { cells: ["sinais nas pontas", "(4,0) e (0,2)", "p está no ângulo"] },
        { cells: ["mid = 3, vértice (4,4)", "lo = 3, hi = 5", "p sobre o raio"] },
        { cells: ["mid = 4, vértice (2,4)", "lo = 3, hi = 4", "p à direita"] },
        { cells: ["aresta (4,4) → (2,4)", "lo = 3, hi = 4", "p à esquerda: 1"] },
      ],
    },
  ],
  pitfalls: [
    "tudo fora → polígono em sentido horário → inverta os vértices",
    "respostas erradas perto do primeiro vértice → há vértices colineares → use o casco sem pontos colineares",
    "ponto na diagonal do leque dado como borda → das arestas do leque, só a primeira e a última são do polígono → teste as duas à parte",
    "resposta sem sentido → o polígono não é convexo → a busca binária nos ângulos não vale",
  ],
  stress: "geometry/point-in-convex.cpp",
};
