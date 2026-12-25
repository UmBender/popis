import type { LibraryDraft } from "../../model";
import code from "./min-rotation.cpp?raw";
import example from "./min-rotation.example.cpp?raw";

export const minRotation: LibraryDraft = {
  id: "min-rotation",
  group: "strings",
  title: "Rotação mínima",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "Comparar ou agrupar strings circulares (colares, polígonos descritos a partir de qualquer vértice): duas são rotações uma da outra se as menores rotações são iguais.",
  whenNot:
    "Para achar um padrão dentro de um texto circular, use `kmp` no texto escrito duas vezes; para ordenar todas as rotações, use `suffix-array`.",
  io: "Entrada: `s` é uma `string`, comparada caractere a caractere (use ASCII).\nSaída: o índice, a partir de 0, em que começa a menor rotação em ordem lexicográfica; em empate, o menor índice.\nBordas: a string vazia dá 0; numa string periódica várias rotações empatam e a resposta é menor que o período.\nEfeitos: nenhum; `s` não é copiado nem alterado.",
  complexity: { time: "O(n)", memory: "O(1)" },
  example: { title: "Forma canônica de uma string circular", code: example },
  visuals: [
    {
      kind: "steps",
      title: "Candidatos em baa",
      caption:
        "`i` e `j` são os dois inícios em disputa; quem perde na letra `k` salta `k + 1` posições.",
      columns: ["i", "j", "k", "letras", "efeito"],
      rows: [
        { cells: ["0", "1", "0", "b > a", "i = 1, j = 2"] },
        { cells: ["1", "2", "0", "a = a", "k = 1"] },
        { cells: ["1", "2", "1", "a < b", "j = 4, resposta 1"] },
      ],
    },
  ],
  pitfalls: [
    "tempo estourado → montar e comparar as `n` rotações custa O(n²) → use os dois candidatos com salto",
    "resposta errada em string periódica → o laço não para quando as rotações são iguais → pare com `k = n` e devolva `min(i, j)`",
    "resposta errada depois de um salto → os dois candidatos viraram o mesmo índice → avance `j` quando `i == j`",
    "rotações iguais dadas como diferentes → comparar os índices devolvidos em vez das strings → compare a rotação que começa em cada índice",
    "acesso fora do vetor → `i + k` passa do fim → use o índice módulo `n`",
  ],
  stress: "strings/min-rotation.cpp",
};
