import type { LibraryDraft } from "../../model";
import code from "./trie.cpp?raw";
import example from "./trie.example.cpp?raw";

export const trie: LibraryDraft = {
  id: "trie",
  group: "strings",
  title: "Trie",
  archetype: "structure",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-19",
  code,
  when: "Dicionário de palavras com contagem por prefixo, autocompletar, DP que quebra um texto em palavras.",
  whenNot:
    "Se basta saber se a palavra existe, use `set` ou `unordered_set`; para procurar um padrão dentro de um texto, o KMP.",
  io: "Entrada: palavras com letras de `FIRST` a `FIRST + ALPHA - 1`.\nSaída: `count(s)` é o número de cópias; `countPrefix(p)`, o de palavras que começam com `p`.\nBordas: a palavra vazia vale; `erase` devolve `false` se não há cópia.\nEfeitos: `insert` cria nós; `erase` só baixa os contadores e não libera memória.",
  complexity: { time: "O(|s|) por operação", memory: "O(ALPHA · letras inseridas)" },
  example: { title: "Contando palavras e prefixos", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "Depois de inserir casa, caso, ca e casa",
      caption: "pass: palavras que passam pelo nó; end: as que terminam nele.",
      diagram: {
        type: "tree",
        nodes: [
          { id: "root", label: "·", note: "pass 4" },
          { id: "c", label: "c", parent: "root", note: "pass 4" },
          { id: "ca", label: "a", parent: "c", note: "end 1" },
          { id: "cas", label: "s", parent: "ca", note: "pass 3" },
          { id: "casa", label: "a", parent: "cas", note: "end 2" },
          { id: "caso", label: "o", parent: "cas", note: "end 1" },
        ],
      },
    },
  ],
  pitfalls: [
    "acesso fora do vetor → maiúscula, espaço ou dígito fora do alfabeto → ajuste `ALPHA` e `FIRST` ou filtre a entrada",
    "memória estourada → `ALPHA` grande com muitas letras → reduza o alfabeto ou troque o `array` por `map`",
  ],
  stress: "strings/trie.cpp",
};
