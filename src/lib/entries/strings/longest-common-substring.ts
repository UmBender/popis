import type { LibraryDraft } from "../../model";
import own from "./longest-common-substring.cpp?raw";
import example from "./longest-common-substring.example.cpp?raw";
import automaton from "./suffix-automaton.cpp?raw";

export const longestCommonSubstring: LibraryDraft = {
  id: "longest-common-substring",
  group: "strings",
  title: "Maior substring comum",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  // The automaton goes first so the template shown compiles alone.
  code: `${automaton}\n${own.replace(/^\/\/ SPDX.*\n/, "")}`,
  when: "O maior trecho contíguo que aparece em duas strings, e onde. É feito pelo autômato de sufixos de `a`, lendo `b` uma vez.",
  whenNot:
    "Substring não é subsequência: se as letras podem pular posições, use a DP de subsequência comum. Para várias strings, use `suffix-array` ou hashing com busca binária no tamanho.",
  io: "Entrada: `a` e `b` são `string` só de letras minúsculas.\nSaída: `{len, startA, startB}`, com índices a partir de 0: o trecho é `[startA, startA + len)` em `a` e `[startB, startB + len)` em `b`. Em empate, o que termina primeiro em `b`, na primeira ocorrência em `a`.\nBordas: sem letra comum, ou com uma string vazia, a resposta é `{0, 0, 0}`.\nEfeitos: nenhum; o autômato é montado a cada chamada.",
  complexity: { time: "O(26 · |a| + |b|)", memory: "O(26 · |a|)" },
  example: { title: "Trecho comum de banana e panama", code: example },
  visuals: [
    {
      kind: "steps",
      title: "Lendo panama no autômato de banana",
      caption:
        "O trecho atual é o maior sufixo do que foi lido de `b` que existe em `a`; sem transição, encurta pelos links.",
      columns: ["j", "b[j]", "trecho atual", "tamanho", "melhor"],
      rows: [
        { cells: ["0", "p", "—", "0", "0"] },
        { cells: ["1", "a", "a", "1", "1"] },
        { cells: ["2", "n", "an", "2", "2"] },
        { cells: ["3", "a", "ana", "3", "3"] },
        { cells: ["4", "m", "—", "0", "3"] },
        { cells: ["5", "a", "a", "1", "3"] },
      ],
    },
  ],
  pitfalls: [
    "resposta maior que a real → ao encurtar pelos links o tamanho não foi reduzido → faça `len` igual ao `len` do estado alcançado",
    "início errado em `a` → o estado representa várias ocorrências e não guarda onde terminou → grave o primeiro fim de cada estado",
    "resposta de subsequência esperada → substring é contígua → use a DP de subsequência comum",
    "memória estourada → o autômato tem 26 transições por estado → monte sobre a string mais curta, ou use `suffix-array`",
    "acesso fora do vetor → letra fora de `a`–`z` em `a` ou `b` → mapeie o alfabeto antes",
  ],
  stress: "strings/longest-common-substring.cpp",
};
