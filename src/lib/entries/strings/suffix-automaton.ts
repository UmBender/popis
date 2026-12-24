import type { LibraryDraft } from "../../model";
import code from "./suffix-automaton.cpp?raw";
import example from "./suffix-automaton.example.cpp?raw";

export const suffixAutomaton: LibraryDraft = {
  id: "suffix-automaton",
  group: "strings",
  title: "Suffix automaton",
  archetype: "structure",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "Muitas consultas sobre as substrings de um texto fixo: se um padrão aparece, quantas vezes, e quantas substrings distintas há. Também é base para DP sobre os estados.",
  whenNot: "Para um só padrão, use `kmp`; para vários padrões fixos num texto, use `aho-corasick`.",
  io: "Entrada: `s` e os padrões `t` são `string` só de letras minúsculas.\nSaída: `contains` diz se `t` é substring; `occurrences` conta as posições em que começa, com sobreposições; `distinctSubstrings` conta as substrings não vazias em `long long`.\nBordas: o padrão vazio está contido e ocorre `n + 1` vezes; o texto vazio vale.\nEfeitos: a construção copia o que precisa de `s`; as consultas não mudam o autômato.",
  complexity: {
    time: "O(26 · n) para montar, O(|t|) por consulta, O(n) em `distinctSubstrings`",
    memory: "O(26 · n), com até 2n − 1 estados a partir de n = 2",
  },
  example: { title: "Ocorrências e substrings distintas de abcbc", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "Links de sufixo de abb",
      caption:
        "Cada nó é um estado, com a sua maior substring e as ocorrências; o pai é o link. O estado de abb também guarda bb.",
      diagram: {
        type: "tree",
        nodes: [
          { id: "root", label: "·" },
          { id: "a", label: "a", parent: "root", note: "×1" },
          { id: "b", label: "b", parent: "root", note: "×2" },
          { id: "ab", label: "ab", parent: "b", note: "×1" },
          { id: "abb", label: "abb", parent: "b", note: "×1" },
        ],
      },
    },
  ],
  pitfalls: [
    "acesso fora do vetor → letra fora de `a`–`z` no texto ou no padrão → mapeie o alfabeto ou troque o 26 e o `'a'`",
    "contagens erradas → o estado clonado começou com a contagem do original → o clone não é fim de prefixo: começa em 0",
    "contagem menor que a esperada → soma pelos links na ordem de criação, que não respeita os clones → acumule em ordem decrescente de `len`",
    "memória estourada → 26 transições por estado e até `2n − 1` estados → para alfabeto grande, troque o `array` por `map`",
    "resposta que estoura `int` → são até `n(n + 1)/2` substrings distintas → guarde o total em `long long`",
  ],
  stress: "strings/suffix-automaton.cpp",
};
