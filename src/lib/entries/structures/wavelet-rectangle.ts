import type { LibraryDraft } from "../../model";
import own from "./wavelet-rectangle.cpp?raw";
import example from "./wavelet-rectangle.example.cpp?raw";
import matrix from "./wavelet-matrix.cpp?raw";

export const waveletRectangle: LibraryDraft = {
  id: "wavelet-rectangle",
  group: "structures",
  title: "Wavelet matrix com retângulos",
  archetype: "structure",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-25",
  // The wavelet matrix goes first so the template shown compiles alone.
  code: `${matrix}\n${own.replace(/^\/\/ SPDX.*\n/, "")}`,
  when: "Somar os pesos dos pontos num retângulo quando os pontos são conhecidos antes e só os pesos mudam, com respostas na hora (online).",
  whenNot:
    "Se não há peso e a pergunta é só contar, use `wavelet-matrix`, sem as BITs. Se surgem pontos novos durante as consultas, use uma Fenwick 2D ou resolva offline.",
  io: "Entrada: `xs[i] >= 0`, o valor de cada posição, e `w[i]`, o seu peso. Os valores ficam fixos; só os pesos mudam.\nSaída: `sum(l, r, lo, hi)` soma `w[i]` com `i` em `[l, r)` e valor em `[lo, hi)`; `add(i, v)` faz `w[i] += v`.\nBordas: intervalo de posições ou de valores vazio dá 0; comprima valores negativos.\nEfeitos: `add` muda o peso de uma posição.",
  complexity: {
    time: "O(log C · log n) por `add` e por `sum`",
    memory: "O(n log C)",
  },
  example: { title: "Soma por faixa de posição e de valor", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "Uma BIT por nível",
      caption:
        "Há uma BIT por nível da wavelet matrix, com os pesos na ordem em que os elementos ficam ali. Cada nó mostra `valor:peso`; a consulta soma o lado dos zeros quando o limite tem bit 1.",
      diagram: {
        type: "tree",
        nodes: [
          { id: "1", label: "2:5 1:7" },
          { id: "2", label: "1:7", parent: "1", side: "left" },
          { id: "3", label: "2:5", parent: "1", side: "right" },
        ],
      },
    },
  ],
  pitfalls: [
    "soma errada com negativos → os valores precisam ser não negativos → comprima ou desloque",
    "peso trocado em vez de somado → `add` soma ao peso atual → para atribuir, some a diferença",
    "ponto incluído na borda → os dois intervalos são semiabertos → para incluir `hi`, passe `hi + 1`",
    "consulta com um ponto que não existe → os valores ficam fixos → insira todos os pontos no início, com peso 0",
  ],
  verify: "https://judge.yosupo.jp/problem/point_add_rectangle_sum",
  stress: "structures/wavelet-rectangle.cpp",
};
