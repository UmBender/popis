import type { LibraryDraft } from "../../model";
import code from "./complement-components.cpp?raw";
import example from "./complement-components.example.cpp?raw";

export const complementComponents: LibraryDraft = {
  id: "complement-components",
  group: "graphs",
  title: "Componentes do complementar",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "Ligam-se os pares que **não** têm aresta: `n` grande, poucas arestas dadas, e o complementar não cabe na memória.",
  whenNot: "O próprio grafo é o que interessa (BFS comum), ou `n` é pequeno e a matriz resolve.",
  io: "Entrada: listas de adjacência de um grafo simples e não dirigido.\nSaída: as componentes do complementar, em ordem do menor vértice, que abre a sua lista.\nBordas: grafo sem arestas dá uma componente só; grafo completo dá `n` componentes de um vértice.\nEfeitos: não altera `g`.",
  complexity: { time: "O(n + m)", memory: "O(n + m)" },
  example: { title: "Um bipartido completo se parte em dois", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "Grafo do exemplo",
      caption:
        "Só faltam as arestas dentro de {0, 1} e dentro de {2, 3, 4}: são as duas componentes.",
      diagram: {
        type: "graph",
        nodes: [
          { id: "0", label: "0", x: 0, y: 0 },
          { id: "1", label: "1", x: 2, y: 0 },
          { id: "2", label: "2", x: 0, y: 2, tone: "correct" },
          { id: "3", label: "3", x: 1, y: 2, tone: "correct" },
          { id: "4", label: "4", x: 2, y: 2, tone: "correct" },
        ],
        edges: [
          { from: "0", to: "2" },
          { from: "0", to: "3" },
          { from: "0", to: "4" },
          { from: "1", to: "2" },
          { from: "1", to: "3" },
          { from: "1", to: "4" },
        ],
      },
    },
  ],
  pitfalls: [
    "tempo quadrático → cada vértice testa todos os outros → percorra só a lista dos não visitados e tire quem entra: a amortização é que quem fica é vizinho",
    "vizinho tratado como ligado → a entrada é dirigida → ponha cada aresta nas duas listas",
    "componentes demais ou de menos → laços ou arestas repetidas inflam a conta → passe um grafo simples",
  ],
  stress: "graphs/complement-components.cpp",
};
