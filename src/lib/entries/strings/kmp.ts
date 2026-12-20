import type { LibraryDraft } from "../../model";
import code from "./kmp.cpp?raw";
import example from "./kmp.example.cpp?raw";

export const kmp: LibraryDraft = {
  id: "kmp",
  group: "strings",
  title: "KMP (função de prefixo)",
  archetype: "algorithm",
  origin: "strings/kmp.cpp",
  author: "Gustavo Bender",
  date: "2026-12-19",
  code,
  when: "Achar todas as ocorrências de um padrão em um texto, menor período de uma string, bordas (prefixo que também é sufixo).",
  whenNot:
    "Para comparar substrings quaisquer, use o hashing de string; para muitos padrões de uma vez, Aho-Corasick (a trie sozinha não basta).",
  io: "Entrada: `text` e `pat`, `string` ou `vector<T>` (só usa `==`).\nSaída: `prefixFunction` devolve `pi`; `kmpMatches`, o início de cada ocorrência, inclusive as sobrepostas.\nBordas: `pat` vazio ocorre em `0..|text|`; `pat` maior que `text` devolve vazio.\nEfeitos: nenhum; as entradas não mudam.",
  complexity: {
    time: "O(n) para `prefixFunction`, O(|text| + |pat|) para `kmpMatches`",
    memory: "O(|pat|) mais as posições devolvidas",
  },
  example: { title: "Ocorrências e menor período", code: example },
  visuals: [
    {
      kind: "steps",
      title: "pi de aabaaab: ao falhar, k cai para pi[k - 1]",
      caption: "k é a borda atual; o texto nunca volta, só k recua.",
      columns: ["i", "s[i]", "k antes", "comparações", "pi[i]"],
      rows: [
        { cells: ["1", "a", "0", "s[0] = a: casa", "1"] },
        { cells: ["2", "b", "1", "s[1] ≠ b, k = 0; s[0] ≠ b", "0"] },
        { cells: ["3", "a", "0", "s[0] = a: casa", "1"] },
        { cells: ["4", "a", "1", "s[1] = a: casa", "2"] },
        { cells: ["5", "a", "2", "s[2] ≠ a, k = 1; s[1] = a: casa", "2"] },
        { cells: ["6", "b", "2", "s[2] = b: casa", "3"] },
      ],
    },
  ],
  pitfalls: [
    "ocorrências sobrepostas somem → `k = 0` depois de achar uma → continue com `k = pi[k - 1]`",
    "período errado → `n - pi[n - 1]` usado sem testar a divisão → só há repetição inteira se o período divide `n`",
  ],
  stress: "strings/kmp.cpp",
};
