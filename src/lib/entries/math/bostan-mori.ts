import type { LibraryDraft } from "../../model";
import own from "./bostan-mori.cpp?raw";
import example from "./bostan-mori.example.cpp?raw";
import ntt from "./ntt.cpp?raw";

export const bostanMoriEntry: LibraryDraft = {
  id: "bostan-mori",
  group: "math",
  title: "K-ésimo coeficiente de uma fração",
  archetype: "math",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-25",
  code: `${ntt}\n${own.replace(/^\/\/ SPDX.*\n/, "")}`,
  when: "Coeficiente de `x^k` em `P(x)/Q(x)` com `k` até 10^18 e grau alto. Uma recorrência linear `s[i] = c[0] s[i-1] + ...` é a fração com `Q = 1 − c[0] x − ...` e `P = (s · Q)` cortado na ordem da recorrência.",
  whenNot:
    "Ordem pequena (até umas centenas): `linear-recurrence` basta e aceita outros módulos. Todos os primeiros coeficientes: use `seriesInv` de `power-series`.",
  io: "Entrada: `p` e `q` com `a[i]` multiplicando `x^i`, e `k >= 0`.\nSaída: o coeficiente, em `[0, 998244353)`.\nBordas: pede `Q(0) ≠ 0`; `p` vazio dá 0; `p` pode ter grau maior que `q`.\nEfeitos: nenhum.",
  complexity: { time: "O(d log d log k)", memory: "O(d)" },
  example: { title: "Fibonacci até 10^18", code: example },
  visuals: [
    {
      kind: "steps",
      title: "x / (1 − x − x²), k = 5",
      caption: "Multiplica por Q(−x), fica com as potências da paridade de k e divide k por 2.",
      columns: ["k", "P", "Q"],
      rows: [
        { cells: ["5", "x", "1 − x − x²"] },
        { cells: ["2", "1 − x", "1 − 3x + x²"] },
        { cells: ["1", "1 − 2x", "1 − 7x + x²"] },
        { cells: ["0", "5 − 2x", "1 − 47x + x²"] },
      ],
    },
  ],
  pitfalls: [
    "resultado 0 ou lixo → `q[0] = 0` → a fração não é uma série de potências",
    "termos errados → sinais de `c` em `Q` → `Q = 1 − c[0] x − c[1] x² − ...`",
  ],
  stress: "math/bostan-mori.cpp",
};
