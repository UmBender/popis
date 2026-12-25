import type { LibraryDraft } from "../../model";
import code from "./min-mod-linear.cpp?raw";
import example from "./min-mod-linear.example.cpp?raw";

export const minModLinear: LibraryDraft = {
  id: "min-mod-linear",
  group: "math",
  title: "Mínimo de progressão modular",
  archetype: "math",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "O menor `(a·i + b) mod m` para `i` em `[0, n)`, ou o primeiro `i` cujo resto cai numa faixa, com `n` grande demais para o laço.",
  whenNot:
    "Para a soma dos restos, use `floor-sum`. Para um resto exato, resolva a congruência com `mod-inverse`.",
  io: "Entrada: `1 <= n, m <= 1e18`, `a` e `b` de qualquer sinal.\nSaída: par {menor resto, primeiro `i` que o atinge}.\nBordas: `m = 1` dá {0, 0}; com `a` múltiplo de `m` todos os restos são iguais e sai `i = 0`.\nEfeitos: nenhum.",
  complexity: { time: "O(log m)", memory: "O(1)" },
  example: { title: "Um caso pequeno e um grande", code: example },
  visuals: [
    {
      kind: "steps",
      title: "minModLinear(5, 10, 7, 4): restos 4, 1, 8, 5, 2",
      caption:
        "Guarda o melhor passo que sobe e o melhor que desce o resto, encurtando um pelo outro como no algoritmo de Euclides; só anda quando o passo que desce cabe no valor atual.",
      columns: ["passo", "sobe / desce (índices)", "i e resto"],
      rows: [
        { cells: ["início", "+7 (1) / −3 (1)", "0, 4"] },
        { cells: ["desce 3", "+7 (1) / −3 (1)", "1, 1"] },
        { cells: ["3 > 1: encurta", "+1 (3) / −3 (1)", "1, 1"] },
        { cells: ["3 > 1: encurta", "+1 (3) / −1 (7)", "7 índices não cabem: fim"] },
      ],
    },
  ],
  pitfalls: [
    "primeiro `i` com resto numa faixa `[lo, hi]` → o resto não é monótono em `i`, então busca binária direta não serve → desloque `b` para `b − lo` e faça a busca binária em `n`, sobre o mínimo dos `n` primeiros, até ele ser `<= hi − lo`",
    "divisão por zero numa versão própria → `a ≡ 0`, e todo `m = 1` cai nesse caso → devolva `{b mod m, 0}` antes do laço",
    "resto negativo → `%` do C++ com `a` ou `b` negativos → reduza para `[0, m)`",
  ],
  stress: "math/min-mod-linear.cpp",
};
