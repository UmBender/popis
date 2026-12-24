import type { LibraryDraft } from "../../model";
import own from "./two-sat.cpp?raw";
import example from "./two-sat.example.cpp?raw";
import scc from "./scc.cpp?raw";

export const twoSat: LibraryDraft = {
  id: "two-sat",
  group: "graphs",
  title: "2-SAT",
  archetype: "algorithm",
  origin: "graph/2-sat.cpp",
  author: "Gustavo Bender",
  date: "2026-12-23",
  // SCC goes first so the template shown compiles alone.
  code: `${scc}\n${own.replace(/^\/\/ SPDX.*\n/, "")}`,
  when: "Escolhas booleanas com restrições entre pares: ou, implica, igual, diferente, no máximo um.",
  whenNot:
    "Só cláusulas de 2 literais; com 3 ou mais o problema é NP-difícil, então busque outra estrutura ou backtracking.",
  io: "Entrada: `n` variáveis e restrições sobre literais (variável, valor).\nSaída: `solve()` diz se há solução; `value[i]` dá uma atribuição.\nBordas: `atMostOne` cria variáveis auxiliares no fim; `value` só vale se `solve()` deu verdadeiro.\nEfeitos: cada restrição acrescenta arestas; `solve()` pode ser chamado de novo após mais restrições.",
  complexity: { time: "O(n + cláusulas)", memory: "O(n + cláusulas)" },
  example: { title: "Solução e contradição", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "Implicações de uma cláusula (a ou b)",
      caption:
        "Cada cláusula vira duas implicações; há solução se x e não-x caem em componentes diferentes.",
      diagram: {
        type: "graph",
        nodes: [
          { id: "¬a", label: "¬a", x: 0, y: 0 },
          { id: "b", label: "b", x: 2, y: 0 },
          { id: "¬b", label: "¬b", x: 0, y: 1 },
          { id: "a", label: "a", x: 2, y: 1 },
        ],
        edges: [
          { from: "¬a", to: "b", directed: true },
          { from: "¬b", to: "a", directed: true },
        ],
      },
    },
  ],
  pitfalls: [
    "resposta insatisfazível inesperada → o valor `false` foi passado onde se queria a negação → `either(a, va, b, vb)` lê `x[a] == va` ou `x[b] == vb`",
    "variável fora do intervalo → usar um índice depois de `atMostOne` sem contar as auxiliares → crie variáveis com `addVar`",
    "cláusula de 3 literais → não cabe em 2-SAT → reformule com variáveis auxiliares só se o problema permitir, como em `atMostOne`",
  ],
  verify: "https://judge.yosupo.jp/problem/two_sat",
  stress: "graphs/two-sat.cpp",
};
