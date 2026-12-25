import type { LibraryDraft } from "../../model";
import code from "./cartesian-tree.cpp?raw";
import example from "./cartesian-tree.example.cpp?raw";

export const cartesianTreeEntry: LibraryDraft = {
  id: "cartesian-tree",
  group: "structures",
  title: "Árvore cartesiana",
  archetype: "structure",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-25",
  code,
  when: "Precisa da árvore em que cada nó é o mínimo do seu intervalo: maiores retângulos, divisão e conquista pelo mínimo.",
  whenNot: "Para só consultar o mínimo de intervalos, use `sparse-table`.",
  io: "Entrada: o vetor e, se quiser, o comparador (`greater` põe o máximo na raiz).\nSaída: o pai de cada índice, `-1` na raiz; o mínimo de intervalo `[l, r]` é o LCA de `l` e `r`.\nBordas: vetor vazio devolve vetor vazio; em empate, o índice menor fica acima.\nEfeitos: nenhum.",
  complexity: { time: "O(n)", memory: "O(n)" },
  example: { title: "Pais por mínimo e por máximo", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "A árvore de {5, 2, 4, 1, 3}",
      caption:
        "O percurso em ordem devolve os índices 0 a 4; o LCA de 0 e 2 é o índice 1, o mínimo de [0, 2].",
      diagram: {
        type: "tree",
        nodes: [
          { id: "3", label: "1", note: "i = 3" },
          { id: "1", label: "2", parent: "3", note: "i = 1" },
          { id: "4", label: "3", parent: "3", note: "i = 4" },
          { id: "0", label: "5", parent: "1", note: "i = 0" },
          { id: "2", label: "4", parent: "1", note: "i = 2" },
        ],
      },
    },
  ],
  pitfalls: [
    "raiz diferente do esperado com valores iguais → o empate deixa o índice menor acima → compare pares se quiser outra regra",
    "árvore invertida → `less` põe o mínimo na raiz → passe `greater` para o máximo",
  ],
  stress: "structures/cartesian-tree.cpp",
};
