import type { LibraryDraft } from "../../model";
import code from "./simplex.cpp?raw";
import example from "./simplex.example.cpp?raw";

export const simplex: LibraryDraft = {
  id: "simplex",
  group: "math",
  title: "Simplex",
  archetype: "math",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-25",
  code,
  when: "Programação linear: maximizar um objetivo linear sob restrições lineares, como mistura, produção ou fluxo com restrições extras, com até algumas centenas de variáveis.",
  whenNot:
    "Variáveis que precisam ser inteiras, ou problema com estrutura de fluxo ou corte: use o algoritmo de grafo, que é exato e mais rápido.",
  io: "Entrada: `a` (m × n), `b` com m valores de qualquer sinal e `c` com n valores.\nSaída: o máximo de `c·x`; `-inf` se inviável e `inf` se ilimitado.\nBordas: `x` só é escrito quando há ótimo finito. Para minimizar, negue `c` e o resultado; `≥` vira `≤` negando a linha; uma igualdade são duas desigualdades; variável livre é a diferença de duas.\nEfeitos: `solve` trabalha numa cópia e pode ser chamado de novo.",
  complexity: { time: "O(mn) por pivô; poucos pivôs na prática", memory: "O(mn)" },
  example: { title: "Lucro máximo com três recursos", code: example },
  visuals: [
    {
      kind: "steps",
      title: "Os vértices visitados no exemplo",
      caption: "Cada pivô anda para um vértice vizinho que não piora o objetivo.",
      columns: ["x", "y", "3x + 5y"],
      rows: [
        { cells: ["0", "0", "0"] },
        { cells: ["4", "0", "12"] },
        { cells: ["4", "3", "27"] },
        { cells: ["2", "6", "36"] },
      ],
    },
  ],
  pitfalls: [
    "resposta `-inf` num modelo que parece viável → restrição `≥` copiada sem negar: com `b` negativo, a fase 1 procura um ponto que não existe → negue a linha inteira de `a` e o `b`",
    "o programa não termina → ciclo de pivôs em vértices degenerados → mantenha a regra de Bland, que escolhe sempre o menor índice",
    "resposta `2.5` onde se esperava um inteiro → o ótimo é um vértice e não precisa ser inteiro → não arredonde; use outro método para variáveis inteiras",
    "erro grande com coeficientes de ordens muito diferentes → o `EPS` absoluto de 1e-9 → mude a escala das linhas antes",
  ],
  stress: "math/simplex.cpp",
};
