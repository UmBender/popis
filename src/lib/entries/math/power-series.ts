import type { LibraryDraft } from "../../model";
import own from "./power-series.cpp?raw";
import example from "./power-series.example.cpp?raw";
import ntt from "./ntt.cpp?raw";

export const powerSeries: LibraryDraft = {
  id: "power-series",
  group: "math",
  title: "Séries de potências",
  archetype: "math",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-25",
  code: `${ntt}\n${own.replace(/^\/\/ SPDX.*\n/, "")}`,
  when: "Funções geradoras com `n` até 10^5 ou 10^6: `exp` monta conjuntos rotulados a partir das peças conexas (e partições, somando `log`), `log` faz o caminho inverso e `seriesPow` eleva a série a `k`.",
  whenNot:
    "`n` até alguns milhares: a recorrência O(n²) é mais curta que a duplicação de Newton. Módulo diferente de 998244353 pede outra convolução.",
  io: "Entrada: `a[i]` multiplica `x^i`, e `n` é a quantidade de coeficientes.\nSaída: os `n` primeiros, em `[0, 998244353)`.\nBordas: o termo constante deve ser não nulo em `seriesInv`, 1 em `seriesLog` e 0 em `seriesExp`; `seriesPow` aceita zeros na frente e dá 1 com `k = 0`, mesmo para a série nula.\nEfeitos: nenhum.",
  complexity: { time: "O(n log n)", memory: "O(n)" },
  example: { title: "Fibonacci, ida e volta, potência", code: example },
  visuals: [
    {
      kind: "steps",
      title: "Newton para 1 / (1 − x)",
      caption: "Cada passo r ← r (2 − a r) dobra a quantidade de coeficientes certos.",
      columns: ["coeficientes", "r", "a · r"],
      rows: [
        { cells: ["1", "1", "1 − x"] },
        { cells: ["2", "1 + x", "1 − x²"] },
        { cells: ["4", "1 + x + x² + x³", "1 − x⁴"] },
      ],
    },
  ],
  pitfalls: [
    "resultado sem sentido → termo constante fora da condição → confira `a[0]` antes",
    "partições erradas → `exp` direto das peças conta conjuntos rotulados → para itens sem rótulo, some `a(x^i) / i` antes do `exp`",
  ],
  stress: "math/power-series.cpp",
};
