import type { LibraryDraft } from "../../model";
import code from "./z-function.cpp?raw";
import example from "./z-function.example.cpp?raw";

export const zFunction: LibraryDraft = {
  id: "z-function",
  group: "strings",
  title: "Função Z",
  archetype: "algorithm",
  origin: "strings/z-function.cpp",
  author: "Gustavo Bender",
  date: "2026-12-19",
  code,
  when: "Quanto cada sufixo repete do começo da string; achar um padrão em um texto sem montar `pat + text`.",
  whenNot:
    "Para bordas e períodos de cada prefixo, use o KMP; para comparar dois trechos quaisquer, o hashing de string.",
  io: "Entrada: `s`, ou `text` e `pat`, `string` ou `vector<T>` (só usa `==`).\nSaída: `z[i]` é o maior prefixo comum de `s` e `s[i..]`; `zMatches` devolve o início de cada ocorrência.\nBordas: `z[0] = n`; `pat` vazio ocorre em `0..|text|`.\nEfeitos: nenhum; as entradas não mudam.",
  complexity: {
    time: "O(n) para `zFunction`, O(|text| + |pat|) para `zMatches`",
    memory: "O(|text| + |pat|)",
  },
  example: { title: "Vetor z e ocorrências", code: example },
  visuals: [
    {
      kind: "steps",
      title: "z de aabxaab: dentro da caixa [l, r), copia z[i - l]",
      caption: "Só compara caracteres além de r, por isso o total é linear.",
      columns: ["i", "parte de", "compara", "z[i]", "[l, r)"],
      rows: [
        { cells: ["1", "0", "a = a, depois a ≠ b", "1", "[1, 2)"] },
        { cells: ["2", "0", "a ≠ b", "0", "[1, 2)"] },
        { cells: ["3", "0", "a ≠ x", "0", "[1, 2)"] },
        { cells: ["4", "0", "casa aab até o fim", "3", "[4, 7)"] },
        { cells: ["5", "min(2, z[1]) = 1", "a ≠ b", "1", "[4, 7)"] },
        { cells: ["6", "min(1, z[2]) = 0", "a ≠ b", "0", "[4, 7)"] },
      ],
    },
  ],
  pitfalls: [
    "resposta conta a string inteira → `z[0] = n` entra no máximo ou na soma → comece de `i = 1` quando quiser só sufixos próprios",
    "tempo quadrático → comparar cada `i` do zero → comece de `min(r - i, z[i - l])`",
  ],
  verify: "https://judge.yosupo.jp/problem/zalgorithm",
  stress: "strings/z-function.cpp",
};
