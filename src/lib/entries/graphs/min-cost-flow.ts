import type { LibraryDraft } from "../../model";
import code from "./min-cost-flow.cpp?raw";
import example from "./min-cost-flow.example.cpp?raw";

export const minCostFlow: LibraryDraft = {
  id: "min-cost-flow",
  group: "graphs",
  title: "Fluxo de custo mínimo",
  archetype: "algorithm",
  origin: "graph/mcf.cpp",
  author: "Gustavo Bender",
  date: "2026-12-23",
  code,
  when: "Fluxo com custo por unidade: atribuição ponderada, transporte, as `k` unidades mais baratas.",
  whenNot: "Sem custos, use Dinic; só emparelhamento sem peso, use Hopcroft-Karp.",
  io: "Entrada: `n` e arestas dirigidas com capacidade e custo; custo negativo pode, ciclo negativo não.\nSaída: `flow(s, t, k)` devolve (fluxo, custo); `flowOn(id)` dá o fluxo de cada aresta.\nBordas: sem caminho o fluxo é 0; `k` limita o total.\nEfeitos: `flow` altera a rede residual.",
  complexity: { time: "O(F (V + E) log V), mais O(V E) com custo negativo", memory: "O(V + E)" },
  example: { title: "Custo negativo sem ciclo negativo", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "Rede do exemplo",
      caption: "Os rótulos são capacidade e custo; o caminho mais barato é 0-1-2-3.",
      diagram: {
        type: "graph",
        nodes: [
          { id: "0", label: "0", x: 0, y: 1 },
          { id: "1", label: "1", x: 1, y: 0 },
          { id: "2", label: "2", x: 2, y: 2 },
          { id: "3", label: "3", x: 3, y: 1 },
        ],
        edges: [
          { from: "0", to: "1", label: "2, 1", directed: true, tone: "correct" },
          { from: "0", to: "2", label: "2, 4", directed: true },
          { from: "1", to: "3", label: "1, 1", directed: true },
          { from: "1", to: "2", label: "1, -2", directed: true, tone: "correct" },
          { from: "2", to: "3", label: "2, 1", directed: true, tone: "correct" },
        ],
      },
    },
  ],
  pitfalls: [
    "custo errado ou laço → há ciclo de custo negativo → elimine o ciclo ou use cancelamento de ciclos",
    "segunda chamada devolve menos → `flow` consome a rede residual → monte uma rede nova por consulta",
    "estouro no custo → fluxo vezes custo passa do tipo → mantenha `long long` nos dois parâmetros",
  ],
  verify: "https://judge.yosupo.jp/problem/min_cost_b_flow",
  stress: "graphs/min-cost-flow.cpp",
};
