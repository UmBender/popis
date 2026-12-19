import type { LibraryDraft } from "../../model";
import code from "./binomials.cpp?raw";
import example from "./binomials.example.cpp?raw";

export const binomials: LibraryDraft = {
  id: "binomials",
  group: "math",
  title: "Combinações com fatoriais",
  archetype: "math",
  origin: "math/modint.comb.cpp",
  author: "Gustavo Bender",
  date: "2026-12-19",
  code,
  when: "Muitas consultas de `C(n, k)` ou `P(n, k)` módulo um primo.",
  whenNot:
    "Módulo composto ou `n >= p`: use o triângulo de Pascal (`n` pequeno) ou o teorema de Lucas (`p` pequeno).",
  io: "Entrada: `Comb<Mint>` com módulo primo maior que `n`; `C(n, k)`, `P(n, k)`, `fact`, `ifact`, `inv`.\nSaída: o valor como `Mint`.\nBordas: `n < 0`, `k < 0` ou `k > n` dão 0; `inv(i)` pede `i >= 1`.\nEfeitos: as tabelas crescem sob demanda.",
  complexity: { time: "O(n) para construir até n, O(1) por consulta", memory: "O(n)" },
  example: { title: "Binomiais", code: example },
  visuals: [
    {
      kind: "steps",
      title: "Tabelas módulo 7 até n = 4",
      caption: "inv[i] sai de um inverso menor; C(4, 2) = f[4] * fi[2] * fi[2] = 6.",
      columns: ["i", "inv[i]", "i!", "1 / i!"],
      rows: [
        { cells: ["1", "1", "1", "1"] },
        { cells: ["2", "4", "2", "4"] },
        { cells: ["3", "5", "6", "6"] },
        { cells: ["4", "2", "3", "5"] },
      ],
    },
  ],
  pitfalls: [
    "resultados zerados ou errados → `n` maior ou igual ao primo → use Lucas nesse caso",
    "valores errados após trocar o módulo → tabelas montadas com o módulo antigo → crie o `Comb` depois de `setMod`",
  ],
  stress: "math/binomials.cpp",
};
