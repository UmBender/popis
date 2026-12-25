import type { LibraryDraft } from "../../model";
import own from "./kd-tree.cpp?raw";
import example from "./kd-tree.example.cpp?raw";
import { withPoint } from "../with-point";

const code = withPoint(own);

export const kdTree: LibraryDraft = {
  id: "kd-tree",
  group: "geometry",
  title: "Árvore k-d",
  archetype: "structure",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-25",
  code,
  when: "Muitas consultas do ponto mais próximo a partir de posições quaisquer, sobre um conjunto fixo de pontos.",
  whenNot:
    "Para o par mais próximo de todos use `closest-pair`; com pontos entrando e saindo, esta árvore não serve.",
  io: "Entrada: `vector<Point<T>>` inteiros, copiado na construção; pontos e consultas com |coordenada| até 1e9.\nSaída: `nearest(p, skip)` devolve um índice de distância mínima e a distância ao quadrado.\nBordas: `skip` não conta; sem ponto que conte, `{-1, LLONG_MAX}`; entre empatados, qualquer um.\nEfeitos: nenhum depois de construída.",
  complexity: { time: "construção O(n log n); consulta O(log n) esperado", memory: "O(n)" },
  example: { title: "Uma consulta solta e o vizinho de um ponto", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "Árvore de (0,0) (5,4) (9,1) (2,7) (8,8)",
      caption:
        "Cada nó corta o lado mais largo da sua caixa; a busca pula a caixa que não pode melhorar.",
      diagram: {
        type: "tree",
        nodes: [
          { id: "a", label: "(5,4) x" },
          { id: "b", label: "(2,7) y", parent: "a", side: "left" },
          { id: "c", label: "(8,8) y", parent: "a", side: "right" },
          { id: "d", label: "(0,0)", parent: "b", side: "left" },
          { id: "e", label: "(9,1)", parent: "c", side: "left" },
        ],
      },
    },
  ],
  pitfalls: [
    "consulta lenta → O(log n) é o esperado em pontos espalhados, não uma garantia → conte com O(n) no pior caso",
    "lento com pontos num círculo consultados do centro → todos ficam à mesma distância e nada é podado → evite ou trate à parte",
    "o vizinho de um ponto é ele mesmo → a consulta conta todos os índices → passe o índice em `skip`",
    "distância negativa → o quadrado estoura o `long long` → mantenha |coordenada| até 1e9",
  ],
  stress: "geometry/kd-tree.cpp",
};
