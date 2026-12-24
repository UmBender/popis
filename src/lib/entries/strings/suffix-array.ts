import type { LibraryDraft } from "../../model";
import code from "./suffix-array.cpp?raw";
import example from "./suffix-array.example.cpp?raw";

export const suffixArray: LibraryDraft = {
  id: "suffix-array",
  group: "strings",
  title: "Suffix array e LCP",
  archetype: "algorithm",
  origin: "strings/suffix-array.cpp",
  author: "Gustavo Bender",
  date: "2026-12-23",
  code,
  when: "Perguntas sobre todas as substrings de um texto: ordenar os sufixos, contar substrings distintas, achar a maior substring repetida ou o LCP de dois sufixos.",
  whenNot: "Para procurar um padrão, use KMP ou função Z; para só comparar trechos, use hashing.",
  io: "Entrada: `s` é uma string ou um `vector<T>` com `<` e `==`; `lcpArray` recebe o mesmo `s` e o `sa` dele.\nSaída: `sa[i]` é o início do i-ésimo menor sufixo; `lcp[i]` compara `sa[i - 1]` com `sa[i]`, e `lcp[0]` é 0.\nBordas: o texto vazio devolve vetores vazios.\nEfeitos: nenhum; `s` e `sa` não mudam.",
  complexity: {
    time: "O(n log n) para o suffix array, O(n) para o LCP",
    memory: "O(n)",
  },
  example: { title: "Sufixos de banana e substrings distintas", code: example },
  visuals: [
    {
      kind: "steps",
      title: "Sufixos de banana em ordem",
      caption:
        "lcp: prefixo comum com o sufixo da linha de cima. Distintas: 21 substrings menos 6 repetidas.",
      columns: ["i", "sa[i]", "sufixo", "lcp[i]"],
      rows: [
        { cells: ["0", "5", "a", "0"] },
        { cells: ["1", "3", "ana", "1"] },
        { cells: ["2", "1", "anana", "3"] },
        { cells: ["3", "0", "banana", "0"] },
        { cells: ["4", "4", "na", "0"] },
        { cells: ["5", "2", "nana", "2"] },
      ],
    },
  ],
  pitfalls: [
    "LCP lido no vizinho errado → `lcp[i]` compara `sa[i - 1]` com `sa[i]`, não com `sa[i + 1]`, e `lcp[0]` é 0 → comece os laços em `i = 1`",
    "contagem de substrings distintas negativa ou errada → `n(n + 1)/2` estoura `int` → calcule `n(n + 1)/2` menos a soma do `lcp` em `long long`",
    "LCP errado entre sufixos não vizinhos → ele é o mínimo do trecho, não um valor só → com `rank`, a inversa de `sa`, e `l < r` os dois ranks, tome o mínimo de `lcp[l + 1..r]` com a sparse table",
    "consulta errada ou fora do vetor para um sufixo com ele mesmo → o trecho `lcp[l + 1..r]` fica vazio quando `l == r` → devolva `n - sa[l]` sem consultar a sparse table",
    "LCP sem sentido → `sa` de outro texto ou texto alterado depois → passe a `lcpArray` o mesmo `s` usado em `suffixArray`",
  ],
  stress: "strings/suffix-array.cpp",
};
