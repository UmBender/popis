import type { LibraryDraft } from "../../model";
import code from "./st-numbering.cpp?raw";
import example from "./st-numbering.example.cpp?raw";

export const stNumbering: LibraryDraft = {
  id: "st-numbering",
  group: "graphs",
  title: "Numeração st",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-25",
  code,
  when: "Ordenar os vértices de `s` a `t` de modo que todo vértice interno tenha um vizinho antes e outro depois, por exemplo para dividir o grafo em dois lados conexos.",
  whenNot:
    "Se a orientação já é dada e não tem ciclos, use `topo-sort`; para saber o que desconecta o grafo, `block-cut-tree`.",
  io: "Entrada: adjacência não dirigida (cada aresta nas duas listas) e `s != t`.\nSaída: os vértices na ordem, com `s` primeiro e `t` último; vazia se não existe. Orientar cada aresta por ela dá um grafo acíclico com uma só fonte e um só sorvedouro.\nBordas: existe só se o grafo com a aresta s-t a mais é biconexo; com `n = 2` devolve `{s, t}`.\nEfeitos: não altera o grafo; a DFS é recursiva.",
  complexity: { time: "O(V + E)", memory: "O(V)" },
  example: { title: "Um pentágono com uma corda, e uma estrela", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "Grafo do exemplo, de 0 a 2",
      caption:
        "Orientando cada aresta do anterior para o posterior fica acíclico, com uma fonte (0) e um sorvedouro (2).",
      diagram: {
        type: "graph",
        nodes: [
          { id: "0", label: "0", x: 0, y: 1, tone: "correct" },
          { id: "1", label: "1", x: 1, y: 0 },
          { id: "2", label: "2", x: 3, y: 0, tone: "correct" },
          { id: "3", label: "3", x: 3, y: 2 },
          { id: "4", label: "4", x: 1, y: 2 },
        ],
        edges: [
          { from: "0", to: "1" },
          { from: "1", to: "2" },
          { from: "2", to: "3" },
          { from: "3", to: "4" },
          { from: "4", to: "0" },
          { from: "1", to: "3" },
        ],
      },
    },
  ],
  pitfalls: [
    "ordem vazia → o grafo com a aresta s-t não é biconexo → há um vértice de corte que separa uma parte de `s` e de `t`",
    "vizinho antes ou depois faltando nas pontas → `s` é a única fonte e `t` o único sorvedouro → a garantia vale só para os internos",
    "ordem vazia num grafo bom → aresta só numa das listas → insira `u` em `g[v]` e `v` em `g[u]`",
    "`n = 2` sem a aresta ainda devolve `{s, t}` → a condição já conta a aresta juntada → confira a adjacência se ela for exigida",
  ],
  stress: "graphs/st-numbering.cpp",
};
