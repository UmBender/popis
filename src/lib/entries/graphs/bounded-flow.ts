import type { LibraryDraft } from "../../model";
import own from "./bounded-flow.cpp?raw";
import example from "./bounded-flow.example.cpp?raw";
import dinic from "./dinic.cpp?raw";

export const boundedFlow: LibraryDraft = {
  id: "bounded-flow",
  group: "graphs",
  title: "Fluxo com limites inferiores",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  // Dinic goes first so the template shown compiles alone.
  code: `${dinic}\n${own.replace(/^\/\/ SPDX.*\n/, "")}`,
  when: "Cada aresta precisa levar pelo menos `lo` e no máximo `hi`: escalas com mínimo por turno, circulações, cobertura obrigatória de arestas.",
  whenNot:
    "Sem limite inferior, use `dinic` direto. Se há custo por aresta, é fluxo de custo mínimo.",
  io: "Entrada: `n` e arestas `addEdge(u, v, lo, hi)`, com `0 ≤ lo ≤ hi`.\nSaída: `feasible()` diz se há circulação; `flow(s, t)` devolve o maior fluxo líquido de `s` para `t`, ou `-1` se inviável; `flowOn(id)`.\nBordas: requer `s != t`; o líquido de `s` para `t` não pode ser negativo; a soma dos `hi` precisa caber em `T`.\nEfeitos: cada chamada recomeça do zero; `flowOn` é o da última chamada viável.\nComo: cada `lo` é enviado de antemão e o saldo vai para uma fonte e um sorvedouro extras; a aresta `t → s` sem limite fecha a circulação.",
  complexity: {
    time: "o de um `dinic` com n + 2 vértices e n + m + 1 arestas",
    memory: "O(n + m)",
  },
  example: { title: "Circulação inviável e fluxo máximo com limites", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "Fluxo [limites] depois de flow(0, 3)",
      caption:
        "Sem a volta 3 → 0 não há circulação, porque 0 → 1 obriga 1 unidade. De 0 a 3 o máximo é 5.",
      diagram: {
        type: "graph",
        nodes: [
          { id: "0", label: "0", x: 0, y: 1, note: "s", tone: "correct" },
          { id: "1", label: "1", x: 2, y: 0 },
          { id: "2", label: "2", x: 2, y: 2 },
          { id: "3", label: "3", x: 4, y: 1, note: "t" },
        ],
        edges: [
          { from: "0", to: "1", label: "3 [1,3]", directed: true },
          { from: "0", to: "2", label: "2 [0,2]", directed: true },
          { from: "1", to: "2", label: "1 [1,2]", directed: true },
          { from: "1", to: "3", label: "2 [0,2]", directed: true },
          { from: "2", to: "3", label: "3 [1,3]", directed: true },
        ],
      },
    },
  ],
  pitfalls: [
    "inviável dado como viável → não conferiu se as arestas extras saturaram → compare o fluxo com a soma dos saldos positivos",
    "fluxo máximo menor que o certo → a aresta de `t` para `s` ficou na rede → zere-a antes de aumentar de `s` a `t`",
    "`flowOn` abaixo do limite → esqueceu de somar `lo` de volta → o fluxo real é `lo` mais o da rede",
  ],
  stress: "graphs/bounded-flow.cpp",
};
