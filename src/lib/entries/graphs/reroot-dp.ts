import type { LibraryDraft } from "../../model";
import code from "./reroot-dp.cpp?raw";
import example from "./reroot-dp.example.cpp?raw";

export const rerootDp: LibraryDraft = {
  id: "reroot-dp",
  group: "graphs",
  title: "DP para todas as raízes",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-25",
  code,
  when: "A resposta de uma DP em árvore é pedida com cada vértice como raiz: soma das distâncias, máximo das distâncias, número de formas de enraizar.",
  whenNot:
    "Para uma raiz só, uma DFS basta. Se só o maior caminho da árvore importa, `tree-diameter`.",
  io: "Entrada: floresta `g`; `merge` associativa com neutro `e`; `addVertex(acc, v)` fecha a DP de `v`; `addEdge(x, v, u)` leva a DP `x` do filho `u` para `v`.\nSaída: `ans[v]`, a DP de `v` como raiz da sua árvore.\nBordas: vértice isolado vale `addVertex(e, v)`; os filhos entram na ordem de `g[v]`, então `merge` não precisa ser comutativa.\nEfeitos: chama as funções O(n) vezes, sem recursão.",
  complexity: { time: "O(n)", memory: "O(n)" },
  example: { title: "Soma das distâncias", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "O que sobe e o que desce",
      caption:
        "Para o filho 3, o pai 1 junta os outros vizinhos: o prefixo (antes de 3) com o sufixo (depois de 3). Assim não é preciso desfazer o filho com uma inversa.",
      diagram: {
        type: "graph",
        nodes: [
          { id: "0", label: "0", x: 0, y: 0, note: "prefixo" },
          { id: "2", label: "2", x: 0, y: 2, note: "prefixo" },
          { id: "1", label: "1", x: 1, y: 1, note: "pai", tone: "accent" },
          { id: "3", label: "3", x: 2, y: 1, note: "filho", tone: "correct" },
          { id: "4", label: "4", x: 3, y: 0 },
          { id: "5", label: "5", x: 3, y: 2 },
        ],
        edges: [
          { from: "0", to: "1", directed: true },
          { from: "2", to: "1", directed: true },
          { from: "1", to: "3", directed: true, tone: "correct" },
          { from: "4", to: "3", directed: true },
          { from: "5", to: "3", directed: true },
        ],
      },
    },
  ],
  pitfalls: [
    "resposta errada só em alguns vértices → subtrair o filho do total quando não há inversa (máximo) → junte prefixos e sufixos dos filhos",
    "vizinhos fora de ordem → `merge` não associativa → garanta a associatividade e `e` neutro dos dois lados",
    "distâncias erradas por n → contar o vértice em `addEdge` e de novo em `addVertex` → cada vértice entra uma vez",
  ],
  verify: "https://cses.fi/problemset/task/1133",
  stress: "graphs/reroot-dp.cpp",
};
