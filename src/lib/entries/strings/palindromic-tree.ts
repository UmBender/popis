import type { LibraryDraft } from "../../model";
import code from "./palindromic-tree.cpp?raw";
import example from "./palindromic-tree.example.cpp?raw";

export const palindromicTree: LibraryDraft = {
  id: "palindromic-tree",
  group: "strings",
  title: "Árvore de palíndromos",
  archetype: "structure",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "Perguntas sobre os palíndromos distintos de um texto que cresce no fim: quantos são, quantas vezes cada um aparece, o maior sufixo palíndromo a cada letra ou DP sobre partições em palíndromos.",
  whenNot:
    "Para testar se um intervalo qualquer é palíndromo, use `manacher`; se há troca de letras no meio, use `string-hashing`.",
  io: "Entrada: letras minúsculas, no construtor ou uma a uma em `add`.\nSaída: `add` devolve o nó do maior sufixo palíndromo; os nós `2 .. t.size() − 1` são os palíndromos distintos, na ordem em que aparecem, e há no máximo `n` palíndromos distintos. `occurrences()` conta por nó, com sobreposições.\nBordas: as duas raízes são `t[0]`, de comprimento −1, e `t[1]`, a palavra vazia; as contagens delas não têm significado.\nEfeitos: `add` pode criar um nó e invalidar referências a `t`; `occurrences()` não altera a árvore.",
  complexity: {
    time: "O(26 · n) para montar (os saltos pelos links são O(n) no total), O(n) em `occurrences`",
    memory: "O(26 · n), com no máximo n + 2 nós",
  },
  example: { title: "Sufixos palíndromos e contagem em abaa", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "Links de sufixo de abaa",
      caption:
        "O pai de cada nó é o seu link, o maior sufixo palíndromo próprio; a nota conta as ocorrências. A raiz de comprimento −1, pai de ε, ficou fora.",
      diagram: {
        type: "tree",
        nodes: [
          { id: "empty", label: "ε" },
          { id: "a", label: "a", parent: "empty", note: "×3" },
          { id: "b", label: "b", parent: "empty", note: "×1" },
          { id: "aba", label: "aba", parent: "a", note: "×1" },
          { id: "aa", label: "aa", parent: "a", note: "×1" },
        ],
      },
    },
  ],
  pitfalls: [
    "acesso antes do começo do texto → comparar `text[i − len − 1]` sem testar o índice → desça pelos links enquanto ele for negativo",
    "nó de uma letra com link para si mesmo → procurar o link a partir da raiz de comprimento −1 → nesse caso o link é a palavra vazia, `t[1]`",
    "contagens menores que as reais → `count` só marca o maior sufixo de cada prefixo → some pelos links em ordem inversa de criação",
    "contagens dobradas → somar os links dentro da própria árvore a cada consulta → acumule numa cópia, como `occurrences()`",
    "acesso fora do vetor → letra fora de `a`–`z` → mapeie o alfabeto ou troque o 26 e o `'a'`",
  ],
  stress: "strings/palindromic-tree.cpp",
};
