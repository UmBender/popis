import type { LibraryDraft } from "../../model";
import own from "./suffix-tree.cpp?raw";
import example from "./suffix-tree.example.cpp?raw";
import suffixArray from "./suffix-array.cpp?raw";

export const suffixTree: LibraryDraft = {
  id: "suffix-tree",
  group: "strings",
  title: "Árvore de sufixos",
  archetype: "structure",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  // The suffix array goes first so the template shown compiles alone.
  code: `${suffixArray}\n${own.replace(/^\/\/ SPDX.*\n/, "")}`,
  when: "Quando a solução precisa andar pela árvore dos sufixos: descer lendo um padrão letra a letra, ou fazer DP sobre as bifurcações (cada letra de cada aresta é uma substring distinta).",
  whenNot:
    "Quase sempre o `suffix-array` basta: com o LCP ele conta substrings distintas e acha repetições usando bem menos memória, e esta árvore é montada a partir dos dois. Para vários padrões conhecidos de uma vez, use `aho-corasick`.",
  io: "Entrada: `text` é uma `string`; nenhum caractere terminador é acrescentado.\nSaída: `nodes[0]` é a raiz; a aresta que chega em cada nó é `s[l, r)`, `depth` é o comprimento da string do nó, `suffix` é o início do sufixo que termina ali (ou -1) e `sa[lo, hi)` são os sufixos da subárvore. `occurrences(t)` devolve os inícios de `t` em ordem crescente.\nBordas: o texto vazio dá só a raiz; o padrão vazio está contido e ocorre em `0..n − 1`.\nEfeitos: a árvore guarda uma cópia do texto.",
  complexity: {
    time: "O(n log n) para montar; O(|t| log σ) para descer e O(k log k) para devolver k inícios",
    memory: "O(n): até 2n nós",
  },
  example: { title: "A árvore de banana e onde ocorre ana", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "Árvore de sufixos de banana",
      caption:
        "O rótulo é o trecho da aresta; `suf` marca o início do sufixo que termina no nó. `a` e `ana` são sufixos que também têm filhos.",
      diagram: {
        type: "tree",
        nodes: [
          { id: "root", label: "·" },
          { id: "a", label: "a", parent: "root", note: "suf 5" },
          { id: "ana", label: "na", parent: "a", note: "suf 3" },
          { id: "anana", label: "na", parent: "ana", note: "suf 1" },
          { id: "banana", label: "banana", parent: "root", note: "suf 0" },
          { id: "na", label: "na", parent: "root", note: "suf 4" },
          { id: "nana", label: "na", parent: "na", note: "suf 2" },
        ],
      },
    },
  ],
  pitfalls: [
    "memória estourada → são até 2n nós, cada um com um vetor de filhos, além do texto e do `sa` → para textos longos, resolva com o `suffix-array` e o LCP",
    "sufixo perdido ao contar folhas → sem terminador, um sufixo que é prefixo de outro termina num nó interno → olhe `suffix >= 0` em todos os nós, ou use `hi - lo` para contar os sufixos abaixo",
    "nó tratado como qualquer substring → um padrão pode acabar no meio de uma aresta → o nó de baixo dá as ocorrências, mas o comprimento é o do padrão, não `depth`",
    "soma errada de substrings distintas → cada aresta vale `r - l` substrings, não 1 → some `r - l` em `long long`",
    "pilha estourada no DFS → com `aaaa...` a árvore é um caminho de n nós → percorra com pilha explícita ou por `depth` decrescente",
  ],
  stress: "strings/suffix-tree.cpp",
};
