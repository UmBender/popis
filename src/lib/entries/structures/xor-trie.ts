import type { LibraryDraft } from "../../model";
import code from "./xor-trie.cpp?raw";
import example from "./xor-trie.example.cpp?raw";

export const xorTrie: LibraryDraft = {
  id: "xor-trie",
  group: "structures",
  title: "Trie de XOR",
  archetype: "structure",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-25",
  code,
  when: "Maior ou menor XOR de um par, k-ésimo ou contagem de XORs com `x` num multiconjunto que muda.",
  whenNot: "Para o XOR de um subconjunto qualquer, e não de um par, use `xor-basis`.",
  io: "Entrada: inteiros em `[0, 2^B)` por `insert` e `erase`.\nSaída: `minXor(x)`, `maxXor(x)` e `kth(x, k)` dão o valor do XOR de um par; `countLess(x, y)` conta os XORs menores que `y`.\nBordas: `erase` devolve falso se não há; `minXor` e `maxXor` pedem o conjunto não vazio, e `kth` pede `0 ≤ k < size()`; para `long long` não negativo, use `B = 63`.\nEfeitos: `insert` cria nós; `erase` só baixa os contadores.",
  complexity: { time: "O(B) por operação", memory: "B · n nós" },
  example: { title: "XOR com 4", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "B = 2 com 1 (01) e 2 (10)",
      caption: "Cada nível é um bit, do mais alto ao mais baixo; a nota conta os valores no nó.",
      diagram: {
        type: "tree",
        nodes: [
          { id: "r", label: "·", note: "2" },
          { id: "0", label: "0", parent: "r", note: "1" },
          { id: "1", label: "1", parent: "r", note: "1" },
          { id: "01", label: "1", parent: "0", note: "1" },
          { id: "10", label: "0", parent: "1", note: "1" },
        ],
      },
    },
  ],
  pitfalls: [
    "XOR errado com valores grandes → `B` menor que o número de bits → use `B` que cubra o maior valor",
    "lixo ou crash em `maxXor` → multiconjunto vazio → teste `size()` antes",
  ],
  stress: "structures/xor-trie.cpp",
};
