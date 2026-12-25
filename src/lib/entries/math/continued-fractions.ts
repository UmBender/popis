import type { LibraryDraft } from "../../model";
import code from "./continued-fractions.cpp?raw";
import example from "./continued-fractions.example.cpp?raw";

export const continuedFractions: LibraryDraft = {
  id: "continued-fractions",
  group: "math",
  title: "Frações contínuas",
  archetype: "math",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "Achar a fração mais próxima de um real com numerador e denominador limitados: recuperar uma razão a partir de um decimal, por exemplo.",
  whenNot:
    "Se a condição é um predicado que dá para testar exatamente com inteiros, use `fraction-binary-search`: aqui a resposta depende da precisão do `long double`.",
  io: "Entrada: `x ≥ 0` em `long double` e `n ≥ 1`.\nSaída: o par `(p, q)` com `p, q ≤ n` mais próximo de `x`.\nBordas: `x > n` dá `(n, 1)`; em empate de distância, qualquer uma das duas.\nEfeitos: nenhum.",
  complexity: { time: "O(log n)", memory: "O(1)" },
  example: { title: "Aproximações de π e uma fração exata", code: example },
  visuals: [
    {
      kind: "steps",
      title: "bestApproximation(π, 100)",
      caption:
        "Cada termo gera um convergente. Quando o próximo termo estoura n, corta-se o termo (semiconvergente) e fica o mais próximo entre os dois.",
      columns: ["termo", "fração"],
      rows: [
        { cells: ["3", "3/1"] },
        { cells: ["7", "22/7"] },
        { cells: ["15 > 14: corta em 4", "91/29 (semiconvergente)"] },
        { cells: ["mais próximo de π", "22/7"] },
      ],
    },
  ],
  pitfalls: [
    "erro em `x` com muitos dígitos → o `long double` tem uns 19 dígitos → mantenha `n` até 1e9",
    "usar só os convergentes → os semiconvergentes também podem ser a melhor resposta → compare o último termo cortado, como o template faz",
    "`x` negativo dando lixo → o template supõe `x ≥ 0` → aproxime `−x` e troque o sinal",
  ],
  stress: "math/continued-fractions.cpp",
};
