import type { LibraryDraft } from "../../model";
import code from "./floor-sum.cpp?raw";
import example from "./floor-sum.example.cpp?raw";

export const floorSum: LibraryDraft = {
  id: "floor-sum",
  group: "math",
  title: "Soma de floor",
  archetype: "math",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "Somar `⌊(a·i + b) / m⌋` ou `(a·i + b) mod m` para `n` grande: conta pontos inteiros sob uma reta.",
  whenNot:
    "Para o menor resto da progressão, use `min-mod-linear`. Com `n` pequeno (até 1e7), o laço direto resolve, sem o O(log m) deste template.",
  io: "Entrada: `0 <= n <= 1e12`, `1 <= m <= 1e12`, `a` e `b` de qualquer sinal.\nSaída: a soma para `i` em `[0, n)`; ela precisa caber em `long long`.\nBordas: `n = 0` dá 0; o floor arredonda para baixo também nos negativos, e o `mod` fica em `[0, m)`.\nEfeitos: nenhum.",
  complexity: { time: "O(log m)", memory: "O(1)" },
  example: { title: "Soma de floor e de restos", code: example },
  visuals: [
    {
      kind: "steps",
      title:
        "floorSum(4, 10, 6, 3): pontos inteiros (x, y) com 0 ≤ x < 4 e 1 ≤ y sob a reta y = (6x + 3)/10",
      caption:
        "Tira as partes inteiras de a/m e b/m; no que sobra, troca os eixos e conta os mesmos pontos deitados, como no algoritmo de Euclides.",
      columns: ["x", "(6x + 3)/10", "pontos na coluna"],
      rows: [
        { cells: ["0", "0,3", "0"] },
        { cells: ["1", "0,9", "0"] },
        { cells: ["2", "1,5", "1"] },
        { cells: ["3", "2,1", "2"] },
        { cells: ["total", "", "3"] },
      ],
    },
  ],
  pitfalls: [
    "soma errada com `a` ou `b` negativos → a divisão do C++ arredonda para zero → reduza para `[0, m)` e some a parte inteira à parte, como o template faz",
    "lixo com valores grandes → estouro no meio da conta, em `a·n·(n−1)/2`, mesmo com a resposta pequena → faça as contas em `__int128`",
    "resposta errada com intervalo fechado → `n` é a quantidade de termos → para `i` em `[l, r]`, passe `n = r − l + 1` e `b + a·l`",
  ],
  stress: "math/floor-sum.cpp",
};
