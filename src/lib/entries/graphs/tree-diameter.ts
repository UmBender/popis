import type { LibraryDraft } from "../../model";
import code from "./tree-diameter.cpp?raw";
import example from "./tree-diameter.example.cpp?raw";

export const treeDiameter: LibraryDraft = {
  id: "tree-diameter",
  group: "graphs",
  title: "Diâmetro da árvore",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-25",
  code,
  when: "Achar o caminho mais longo de uma árvore, com o comprimento e os vértices: raio, centro, pior distância entre dois pontos.",
  whenNot:
    "Com peso negativo as duas buscas falham: use DP nas subárvores, juntando as duas melhores descidas de cada vértice. Para a maior distância a partir de cada vértice, `reroot-dp`.",
  io: "Entrada: lista de adjacência `(vizinho, peso)` de uma árvore, nos dois sentidos, com pesos não negativos.\nSaída: o comprimento em `long long` e os vértices de um caminho máximo, de uma ponta à outra.\nBordas: sem vértices, `{0, {}}`; árvore de um vértice, `{0, {0}}`; com vários caminhos máximos, devolve um.\nEfeitos: faz duas buscas em profundidade, sem recursão.",
  complexity: { time: "O(n)", memory: "O(n)" },
  example: { title: "Árvore com pesos", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "Duas buscas",
      caption:
        "A primeira busca, a partir de 0, acha a ponta 4; a segunda, a partir de 4, acha a outra ponta e o caminho.",
      diagram: {
        type: "graph",
        nodes: [
          { id: "0", label: "0", x: 0, y: 0, note: "outra ponta", tone: "correct" },
          { id: "2", label: "2", x: 0, y: 2 },
          { id: "1", label: "1", x: 1, y: 1 },
          { id: "3", label: "3", x: 2, y: 1 },
          { id: "4", label: "4", x: 3, y: 0, note: "1ª ponta", tone: "correct" },
          { id: "5", label: "5", x: 3, y: 2 },
        ],
        edges: [
          { from: "0", to: "1", label: "4", tone: "correct" },
          { from: "1", to: "2", label: "2" },
          { from: "1", to: "3", label: "1", tone: "correct" },
          { from: "3", to: "4", label: "5", tone: "correct" },
          { from: "3", to: "5", label: "2" },
        ],
      },
    },
  ],
  pitfalls: [
    "diâmetro menor que o certo → peso negativo, e o vértice mais distante já não é ponta → troque as duas buscas por DP",
    "resposta errada com pesos grandes → soma em `int` → acumule em `long long`",
    "estouro de pilha num caminho longo → DFS recursiva → use pilha explícita",
  ],
  verify: "https://judge.yosupo.jp/problem/tree_diameter",
  stress: "graphs/tree-diameter.cpp",
};
