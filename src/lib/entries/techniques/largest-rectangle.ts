import type { LibraryDraft } from "../../model";
import code from "./largest-rectangle.cpp?raw";
import example from "./largest-rectangle.example.cpp?raw";

export const largestRectangle: LibraryDraft = {
  id: "largest-rectangle",
  group: "techniques",
  title: "Maior retângulo",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-25",
  code,
  when: "O maior retângulo sob um histograma, ou só de células livres numa grade: cada linha da grade vira um histograma das células livres que terminam nela. Uma pilha monótona de alturas fecha cada barra uma vez.",
  whenNot:
    "Para o maior quadrado, uma DP de três vizinhos é mais curta. Se a grade muda entre consultas, esta varredura tem de ser refeita.",
  io: "Entrada: alturas `>= 0`, ou linhas de mesmo tamanho e o caractere de célula livre.\nSaída: a área, com as barras `[l, r)` ou as linhas `[top, bottom)` e colunas `[left, right)`.\nBordas: entrada vazia, matriz vazia ou sem nenhuma célula livre devolvem tudo 0.\nEfeitos: nenhum.",
  complexity: {
    time: "O(n) no histograma, O(h · w) na grade",
    memory: "O(n) no histograma, O(w) na grade",
  },
  example: { title: "Um histograma e uma grade 3 × 4", code: example },
  visuals: [
    {
      kind: "steps",
      title: "h = 2 1 5 6 2 3: barras fechadas",
      columns: ["i", "fecha (altura × largura)", "melhor"],
      rows: [
        { cells: ["1", "2 × 1", "2"] },
        { cells: ["4", "6 × 1, 5 × 2", "10"] },
        { cells: ["6 (fim)", "3 × 1, 2 × 4, 1 × 6", "10"] },
      ],
    },
  ],
  pitfalls: [
    "barras que sobram na pilha nunca contam → laço até `n - 1` → uma sentinela de altura 0 no fim",
    "largura curta com alturas iguais → a barra nova não herda o começo da que saiu → ao desempilhar, `start = l`",
    "área errada → `int` no produto → altura em `long long`",
  ],
  stress: "techniques/largest-rectangle.cpp",
};
