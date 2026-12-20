import type { LibraryDraft } from "../../model";
import code from "./dinic.cpp?raw";
import example from "./dinic.example.cpp?raw";

export const dinic: LibraryDraft = {
  id: "dinic",
  group: "graphs",
  title: "Dinic (fluxo máximo)",
  archetype: "algorithm",
  origin: "graph/dinic.cpp",
  author: "Gustavo Bender",
  date: "2026-12-19",
  code,
  when: "Fluxo máximo, corte mínimo, emparelhamento bipartido e caminhos disjuntos.",
  whenNot:
    "Se há custo por aresta, use fluxo de custo mínimo; só o tamanho de um emparelhamento bipartido sai mais simples com Hopcroft-Karp.",
  io: "Entrada: `n`, arestas `addEdge(u, v, cap)`, a fonte `s` e o sorvedouro `t`.\nSaída: `flow(s, t)` devolve o fluxo acrescentado; `flowOn(id)` e `minCut()`.\nBordas: supõe `s != t` e capacidades não negativas.\nEfeitos: `flow` muda as capacidades residuais; nova chamada continua do fluxo atual.",
  complexity: { time: "O(V² E) no geral, O(E √V) com capacidades unitárias", memory: "O(V + E)" },
  example: { title: "Fluxo, fluxo por aresta e corte", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "Fluxo/capacidade depois de flow(0, 3)",
      caption: "As arestas saturadas que saem da fonte formam o corte mínimo, de valor 5.",
      diagram: {
        type: "graph",
        nodes: [
          { id: "0", label: "0", x: 0, y: 1, note: "fonte", tone: "correct" },
          { id: "1", label: "1", x: 2, y: 0 },
          { id: "2", label: "2", x: 2, y: 2 },
          { id: "3", label: "3", x: 4, y: 1, note: "sorvedouro" },
        ],
        edges: [
          { from: "0", to: "1", directed: true, label: "3/3", tone: "warning" },
          { from: "0", to: "2", directed: true, label: "2/2", tone: "warning" },
          { from: "1", to: "2", directed: true, label: "1/5" },
          { from: "1", to: "3", directed: true, label: "2/2" },
          { from: "2", to: "3", directed: true, label: "3/3" },
        ],
      },
    },
  ],
  pitfalls: [
    "fluxo menor que o esperado em grafo não dirigido → `addEdge` é dirigida → adicione os dois sentidos",
    "segunda chamada devolve 0 → o fluxo anterior continua na rede → some os retornos ou recrie o objeto",
    "`minCut` sem sentido → chamado antes de `flow` → chame `flow` primeiro",
  ],
  verify: "https://judge.yosupo.jp/problem/bipartite_matching",
  stress: "graphs/dinic.cpp",
};
