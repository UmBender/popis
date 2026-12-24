import type { LibraryDraft } from "../../model";
import code from "./manacher.cpp?raw";
import example from "./manacher.example.cpp?raw";

export const manacher: LibraryDraft = {
  id: "manacher",
  group: "strings",
  title: "Manacher",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "Perguntas sobre palíndromos de um texto fixo: a maior substring palíndroma, quantas substrings são palíndromas ou se um intervalo qualquer é um.",
  whenNot: "Se o texto recebe atualizações, use `string-hashing` e compare o trecho com o reverso.",
  io: "Entrada: `s` é uma `string`; os intervalos são semiabertos, com índices a partir de 0.\nSaída: `odd[i] ≥ 1` é o maior `k` com `[i − k + 1, i + k)` palíndromo; `even[i] ≥ 0` é o maior `k` com `[i − k, i + k)` palíndromo, de centro entre `i − 1` e `i`. Em `aba`, `odd` é 1, 2, 1; em `abba`, `even[2]` é 2. `longest()` devolve `{l, r}` do primeiro palíndromo mais longo.\nBordas: `isPalindrome(l, r)` pede `0 ≤ l ≤ r ≤ n`, e o intervalo vazio é palíndromo; no texto vazio, `longest()` é `{0, 0}`.\nEfeitos: nenhum; `s` não é guardado nem alterado.",
  complexity: {
    time: "O(n) para montar, O(1) em `isPalindrome`, O(n) em `longest`",
    memory: "O(n)",
  },
  example: { title: "Maior palíndromo e contagem", code: example },
  visuals: [
    {
      kind: "steps",
      title: "Raios de abaab",
      caption:
        "Cada raio começa pelo do centro espelhado dentro do palíndromo que vai mais à direita, e só então cresce.",
      columns: ["i", "s[i]", "odd[i]", "ímpar", "even[i]", "par"],
      rows: [
        { cells: ["0", "a", "1", "a", "0", "—"] },
        { cells: ["1", "b", "2", "aba", "0", "—"] },
        { cells: ["2", "a", "1", "a", "0", "—"] },
        { cells: ["3", "a", "1", "a", "2", "baab"] },
        { cells: ["4", "b", "1", "b", "0", "—"] },
      ],
    },
  ],
  pitfalls: [
    "resposta deslocada de um nos palíndromos pares → `even[i]` é o centro entre `i − 1` e `i`, não entre `i` e `i + 1` → o palíndromo par é `[i − even[i], i + even[i])`",
    "comprimento ímpar errado → `odd[i]` é o raio contando o centro, não o comprimento → o comprimento é `2 * odd[i] − 1`, e o par é `2 * even[i]`",
    "contagem de substrings palíndromas negativa → são até `n(n + 1)/2`, o que estoura `int` → some `odd[i] + even[i]` em `long long`",
    "acesso fora do vetor em `isPalindrome` → `r` inclusivo ou maior que `n` → passe o intervalo semiaberto `[l, r)`",
    "respostas antigas depois de mudar o texto → os raios valem só para o `s` da construção → monte de novo ou use `string-hashing`",
  ],
  stress: "strings/manacher.cpp",
};
