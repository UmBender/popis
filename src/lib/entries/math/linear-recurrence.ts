import type { LibraryDraft } from "../../model";
import own from "./linear-recurrence.cpp?raw";
import example from "./linear-recurrence.example.cpp?raw";
import modint from "./modint.cpp?raw";

export const linearRecurrenceEntry: LibraryDraft = {
  id: "linear-recurrence",
  group: "math",
  title: "K-ésimo termo de recorrência linear",
  archetype: "math",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-25",
  code: `${modint}\n${own.replace(/^\/\/ SPDX.*\n/, "")}`,
  when: "Termo de índice até 10^18 de uma recorrência linear com ordem `n` de até umas centenas ou milhares. A convenção de `c` é a de `berlekamp-massey`.",
  whenNot:
    "Ordem pequena e fixa: a potência de matriz de `matrix` basta. `k` pequeno: simule. Com `n` grande (dezenas de milhares), use `bostan-mori`.",
  io: "Entrada: `s` com ao menos `c.size()` primeiros termos, os coeficientes `c` de `s[i] = c[0] s[i-1] + ...` e `0 <= k`, módulo primo.\nSaída: o termo `k`.\nBordas: `c` vazio dá 0; `k` menor que `n` devolve `s[k]`; termos de `s` além dos `n` primeiros são ignorados.\nEfeitos: nenhum.",
  complexity: { time: "O(n² log k)", memory: "O(n)" },
  example: { title: "Fibonacci até 10^18", code: example },
  visuals: [
    {
      kind: "steps",
      title: "Fibonacci, k = 10",
      caption: "O expoente de x cresce pelos bits de k, sempre reduzido por x^2 = x + 1.",
      columns: ["bit de k", "expoente", "x^e reduzido"],
      rows: [
        { cells: ["1", "1", "x"] },
        { cells: ["0", "2", "x + 1"] },
        { cells: ["1", "5", "5x + 3"] },
        { cells: ["0", "10", "55x + 34"] },
      ],
    },
  ],
  pitfalls: [
    "termo errado → `c` na ordem contrária → `c[0]` multiplica `s[i-1]`",
    "acesso fora do vetor → `s` tem menos termos que `c` → calcule os `n` primeiros antes",
  ],
  stress: "math/linear-recurrence.cpp",
};
