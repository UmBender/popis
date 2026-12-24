import type { LibraryDraft } from "../../model";
import code from "./matrix-inverse.cpp?raw";
import example from "./matrix-inverse.example.cpp?raw";

export const matrixInverse: LibraryDraft = {
  id: "matrix-inverse",
  group: "math",
  title: "Matriz inversa",
  archetype: "math",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "Resolver `A x = b` para muitos `b` com a mesma `A`, ou quando a fórmula pede a própria inversa (por exemplo, cadeias de Markov absorventes).",
  whenNot:
    "Para um sistema só, use `gaussian-elimination`: é mais rápido e perde menos precisão. Módulo composto: o pivô pode não ter inverso.",
  io: "Entrada: matriz `n x n` sobre um corpo (`double` ou `ModInt` de módulo primo).\nSaída: a inversa em `optional`, vazio se a matriz é singular.\nBordas: 0 × 0 devolve a matriz vazia; em `double`, pivô até `1e-9` conta como zero.\nEfeitos: a matriz é copiada, a original não muda.",
  complexity: { time: "O(n³)", memory: "O(n²)" },
  example: { title: "Inversa e matriz singular", code: example },
  visuals: [
    {
      kind: "steps",
      title: "Gauss-Jordan em [A | I]",
      caption: "As operações que levam A à identidade levam a identidade a A⁻¹.",
      columns: ["passo", "A", "direita"],
      rows: [
        { cells: ["início", "[[2,1],[1,1]]", "[[1,0],[0,1]]"] },
        { cells: ["pivô 0", "[[1,.5],[0,.5]]", "[[.5,0],[-.5,1]]"] },
        { cells: ["pivô 1", "[[1,0],[0,1]]", "[[1,-1],[-1,2]]"] },
      ],
    },
  ],
  pitfalls: [
    "resultado muito impreciso → sem pivô parcial em `double` o erro cresce → troque pela linha de maior valor absoluto",
    "`A * inv` longe da identidade → matriz mal condicionada (como a de Hilbert) → use `ModInt` ou `__float128`",
    "falha ao acessar o resultado → matriz singular devolve `optional` vazio → teste antes de usar `*inv`",
  ],
  verify: "https://judge.yosupo.jp/problem/inverse_matrix",
  stress: "math/matrix-inverse.cpp",
};
