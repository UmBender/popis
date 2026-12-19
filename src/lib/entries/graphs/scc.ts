import type { LibraryDraft } from "../../model";
import code from "./scc.cpp?raw";
import example from "./scc.example.cpp?raw";

export const scc: LibraryDraft = {
  id: "scc",
  group: "graphs",
  title: "Componentes fortemente conexas",
  archetype: "algorithm",
  origin: "graph/scc.cpp",
  author: "Gustavo Bender",
  date: "2026-12-19",
  code,
  when: "Alcançabilidade mútua em grafo dirigido, condensar ciclos num DAG, 2-SAT.",
  whenNot:
    "Em grafo não dirigido, use DSU ou BFS; para pontes e articulações, use low-link não dirigido.",
  io: "Entrada: lista de adjacência dirigida.\nSaída: `count`, `comp[v]`, `components()` e `condensation(g)`.\nBordas: toda aresta `u -> v` tem `comp[u] <= comp[v]`; grafo vazio dá `count = 0`.\nEfeitos: calculado no construtor, sem recursão; `g` não muda.",
  complexity: { time: "O(n + m)", memory: "O(n + m)" },
  example: { title: "Componentes e DAG condensado", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "Dois ciclos ligados por uma aresta",
      caption: "A nota é comp[v]; os ids já saem em ordem topológica.",
      diagram: {
        type: "graph",
        nodes: [
          { id: "0", label: "0", x: 0, y: 0, note: "c = 0", tone: "correct" },
          { id: "1", label: "1", x: 1, y: 1, note: "c = 0", tone: "correct" },
          { id: "2", label: "2", x: 2, y: 0, note: "c = 0", tone: "correct" },
          { id: "3", label: "3", x: 3, y: 1, note: "c = 1", tone: "warning" },
          { id: "4", label: "4", x: 4, y: 0, note: "c = 1", tone: "warning" },
        ],
        edges: [
          { from: "0", to: "1", directed: true, tone: "correct" },
          { from: "1", to: "2", directed: true, tone: "correct" },
          { from: "2", to: "0", directed: true, tone: "correct" },
          { from: "2", to: "3", directed: true },
          { from: "3", to: "4", directed: true, tone: "warning" },
          { from: "4", to: "3", directed: true, tone: "warning" },
        ],
      },
    },
  ],
  pitfalls: [
    "DP no DAG na ordem errada → os ids vão das fontes para os sumidouros → percorra de `count - 1` a 0 para DP que depende dos sucessores",
    "`condensation` com arestas inesperadas → foi passado um grafo diferente → passe o mesmo `g` do construtor",
  ],
  verify: "https://judge.yosupo.jp/problem/scc",
  stress: "graphs/scc.cpp",
};
