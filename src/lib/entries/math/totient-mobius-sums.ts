import type { LibraryDraft } from "../../model";
import own from "./totient-mobius-sums.cpp?raw";
import example from "./totient-mobius-sums.example.cpp?raw";
import phi from "./euler-phi.cpp?raw";

export const totientMobiusSums: LibraryDraft = {
  id: "totient-mobius-sums",
  group: "math",
  title: "Somas de φ e de μ",
  archetype: "math",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code: `${phi}\n${own.replace(/^\/\/ SPDX.*\n/, "")}`,
  when: "Somar φ(i) ou μ(i) até `n` por volta de 1e9 a 1e11, onde um crivo não cabe.",
  whenNot:
    "Até uns 1e7, some as tabelas de `euler-phi`, sem agrupar quocientes. Para somas de `floor` de uma reta, use `floor-sum`.",
  io: "Entrada: limite do crivo `b >= 0` e `0 <= n <= 1e11`.\nSaída: `phi(n)` em `__int128` e `mobius(n)` em `long long`, somas de 1 a `n`.\nBordas: `n = 0` dá 0.\nEfeitos: guarda os valores já calculados entre chamadas.",
  complexity: { time: "O(n^(2/3))", memory: "O(n^(2/3))" },
  example: { title: "Somas até 1e6 e pares coprimos", code: example },
  visuals: [
    {
      kind: "steps",
      title: "phi(10), com o crivo até b = 3",
      caption: "Parte de n(n+1)/2 = 55 e tira phi(n/d) para d ≥ 2, agrupando os quocientes iguais.",
      columns: ["d", "10/d", "subtrai", "resta"],
      rows: [
        { cells: ["2", "5", "1 · phi(5) = 10", "45"] },
        { cells: ["3", "3", "1 · phi(3) = 4", "41"] },
        { cells: ["4..5", "2", "2 · phi(2) = 4", "37"] },
        { cells: ["6..10", "1", "5 · phi(1) = 5", "32"] },
      ],
    },
  ],
  pitfalls: [
    "tempo estourado → limite do crivo pequeno demais → use `b` perto de `n^(2/3)`, até onde a memória deixar (5e6 já basta para 1e10)",
    "memória estourada → limite do crivo grande demais, cerca de 25 bytes por posição → baixe `b`",
    "soma de φ negativa → passa de `long long` perto de 5e9 → ela sai em `__int128`; reduza pelo módulo antes de imprimir ou imprima dígito a dígito",
    "pares coprimos até `n` errados → os pares ordenados coprimos até `n` são `2·phi(n) − 1`, pois o par (1, 1) conta uma vez → não ordenados: `phi(n)`",
  ],
  stress: "math/totient-mobius-sums.cpp",
};
