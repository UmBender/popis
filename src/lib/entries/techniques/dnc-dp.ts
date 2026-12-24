import type { LibraryDraft } from "../../model";
import code from "./dnc-dp.cpp?raw";
import example from "./dnc-dp.example.cpp?raw";

export const dncDp: LibraryDraft = {
  id: "dnc-dp",
  group: "techniques",
  title: "DP com divisão e conquista",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "Cortar um vetor em exatamente `k` trechos com custo mínimo, quando o melhor último corte nunca anda para trás conforme o prefixo cresce (ótimo monótono). Isso vale se o custo cumpre a desigualdade quadrangular: para `a <= b < c <= d`, `cost(a, c) + cost(b, d) <= cost(a, d) + cost(b, c)`.",
  whenNot:
    "Sem a condição, a resposta sai errada em silêncio: não há erro nem aviso, só um mínimo maior que o verdadeiro. Para conferir, compare com a DP O(k · n²) em entradas pequenas aleatórias, ou teste `cost(l, r) + cost(l + 1, r + 1) <= cost(l, r + 1) + cost(l + 1, r)` para todo `l + 1 < r`. Se não há número fixo de trechos, ou se cada estado depende da própria camada, é outra técnica.",
  io: "Entrada: `n`, `k` com `1 <= k <= n` e `cost(l, r)`, o custo do trecho não vazio `[l, r)`, em `long long`.\nSaída: o menor custo total de cortar `[0, n)` em exatamente `k` trechos.\nBordas: `k == 1` dá `cost(0, n)`; `k == n` deixa um elemento por trecho.\nEfeitos: nenhum além das chamadas de `cost`.",
  complexity: { time: "O(k · n log n) chamadas de cost", memory: "O(n)" },
  example: { title: "Soma ao quadrado com 1, 2 e 3 trechos", code: example },
  visuals: [
    {
      kind: "steps",
      title: "A segunda camada de 2 1 3 1 2",
      caption:
        "O custo é a soma do trecho ao quadrado. Cada chamada resolve o prefixo do meio, e o corte escolhido limita os cortes das duas metades.",
      columns: ["prefixo", "cortes testados", "melhor corte", "custo"],
      rows: [
        { cells: ["3", "1 2", "2", "18"] },
        { cells: ["2", "1", "1", "5"] },
        { cells: ["4", "2 3", "2", "25"] },
        { cells: ["5", "2 3 4", "2", "45"] },
      ],
    },
  ],
  pitfalls: [
    "resposta maior que a certa → o custo não cumpre a desigualdade quadrangular → confira contra a DP O(k · n²) ou use outra técnica",
    "custo negativo ou lixo → soma ao quadrado estoura `int` → faça `cost` devolver `long long`",
    "tempo estourado → `cost` percorre o trecho em O(n) → use somas de prefixo para responder em O(1)",
    "condição quebrada com a soma ao quadrado → há valores negativos → ela só vale com valores não negativos",
  ],
  stress: "techniques/dnc-dp.cpp",
};
