import type { LibraryDraft } from "../../model";
import code from "./xor-basis.cpp?raw";
import example from "./xor-basis.example.cpp?raw";

export const xorBasis: LibraryDraft = {
  id: "xor-basis",
  group: "math",
  title: "Base XOR",
  archetype: "math",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "Perguntas sobre os XOR de subconjuntos: máximo, se um valor aparece, quantos valores distintos há, o k-ésimo.",
  whenNot:
    "Máximo XOR de só **um par** de valores: use uma trie binária. XOR de um intervalo fixo: prefixos bastam.",
  io: "Entrada: valores de 64 bits sem sinal, um por vez com `insert`.\nSaída: `contains`, `maxXor(x)`, `rank()` e `kth(k)`; o conjunto gerado tem `2^posto` valores e sempre inclui o 0 (subconjunto vazio).\nBordas: `kth` pede `0 <= k < 2^rank()`; base vazia só gera o 0.\nEfeitos: só `insert` muda a base; não há remoção.",
  complexity: { time: "O(64) por operação", memory: "O(64)" },
  example: { title: "Inserções, máximo e k-ésimo", code: example },
  visuals: [
    {
      kind: "steps",
      title: "Inserir 6, 3 e 5 (em binário)",
      caption:
        "Cada vetor tem um bit líder que só ele tem. O conjunto gerado é {0, 3, 5, 6}: posto 2.",
      columns: ["x", "reduzido", "base"],
      rows: [
        { cells: ["110", "110 (novo)", "110"] },
        { cells: ["011", "011 (novo, limpa o bit 1 de 110)", "101, 011"] },
        { cells: ["101", "000 (já gerado)", "101, 011"] },
      ],
    },
  ],
  pitfalls: [
    "contagem errada por um → esquecer que o subconjunto vazio gera o 0 → são `2^posto` valores; para excluir o 0, veja se algum `insert` devolveu falso",
    "`kth` devolve lixo → `k >= 2^rank()` → confira o limite antes; com posto 64 todo `k` vale",
    "máximo errado com valores negativos → o sinal vira o bit 63 → trabalhe com valores sem sinal",
  ],
  stress: "math/xor-basis.cpp",
};
