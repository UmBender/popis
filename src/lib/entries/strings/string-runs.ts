import type { LibraryDraft } from "../../model";
import own from "./string-runs.cpp?raw";
import example from "./string-runs.example.cpp?raw";
import suffixArray from "./suffix-array.cpp?raw";

export const stringRuns: LibraryDraft = {
  id: "string-runs",
  group: "strings",
  title: "Repetições maximais (runs)",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  // The suffix array goes first so the template shown compiles alone.
  code: `${suffixArray}\n${own.replace(/^\/\/ SPDX.*\n/, "")}`,
  when: "Perguntas sobre todas as repetições de um texto: contar quadrados (`ww`), achar o trecho periódico mais longo ou de maior expoente, ou somar algo sobre os trechos com período `p`.",
  whenNot:
    "Para o período da string toda ou dos prefixos dela, use `kmp` ou função Z; para testar se um trecho tem um período dado, `string-hashing` compara `[l, r − p)` com `[l + p, r)`.",
  io: "Entrada: `s` é uma `string`.\nSaída: as triplas `{p, l, r}`, ordenadas por `(l, r)`: `s[l, r)` tem período mínimo `p`, `r − l ≥ 2p`, e não cresce para nenhum lado sem perder o período.\nBordas: textos vazios ou sem repetição devolvem um vetor vazio.\nEfeitos: nenhum.",
  complexity: { time: "O(n log n)", memory: "O(n log n)" },
  example: { title: "Runs e quadrados de mississippi", code: example },
  visuals: [
    {
      kind: "steps",
      title: "Os runs de mississippi",
      caption:
        "Cada run é um trecho periódico que não cresce; o expoente é o comprimento dividido por `p`.",
      columns: ["trecho", "l", "r", "p", "expoente"],
      rows: [
        { cells: ["ississi", "1", "8", "3", "7/3"] },
        { cells: ["ss", "2", "4", "1", "2"] },
        { cells: ["ss", "5", "7", "1", "2"] },
        { cells: ["pp", "8", "10", "1", "2"] },
      ],
    },
  ],
  pitfalls: [
    "esperar uma resposta por período ou por quadrado → há no máximo `n` runs e cada um junta todas as repetições dele: `aaaa` é um run só, com `p = 1` → gere o que precisa a partir de cada run",
    "quadrados contados pela metade → um run de período `p` tem quadrados de comprimento `2p`, `4p`, `6p`, … → para cada `k` com `2kp ≤ r − l`, some `r − l − 2kp + 1` em `long long`",
    "rotações esquecidas → o run guarda só o trecho; os quadrados começam em qualquer posição dele → não use só o começo `l`",
    "resposta errada para o período da string toda → um run diz o período mínimo do trecho, e trechos periódicos sem duas cópias inteiras não aparecem → para isso use `kmp`",
    "memória estourada → são três suffix arrays e duas sparse tables → conte cerca de `2 n log n` inteiros só nas tabelas",
  ],
  stress: "strings/string-runs.cpp",
};
