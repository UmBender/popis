import type { LibraryDraft } from "../../model";
import code from "./simpson-integration.cpp?raw";
import example from "./simpson-integration.example.cpp?raw";

export const simpsonIntegration: LibraryDraft = {
  id: "simpson-integration",
  group: "math",
  title: "Integração de Simpson",
  archetype: "math",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-25",
  code,
  when: "Área, comprimento ou volume por fatias quando a primitiva é desconhecida: união de figuras, área sob uma curva, probabilidade contínua.",
  whenNot:
    "Há fórmula fechada ou a área é de um polígono. Integral imprópria ou com singularidade precisa de mudança de variável.",
  io: "Entrada: `f`, os extremos `a` e `b` e o número de parábolas `n ≥ 1` ou a tolerância `eps`.\nSaída: a integral; com `a > b` o sinal troca.\nBordas: `a = b` dá 0; exata para polinômios de grau até 3.\nEfeitos: `f` é chamada também nas pontas `a` e `b`.",
  complexity: {
    time: "O(n) fixa; a adaptativa gasta mais onde `f` varia",
    memory: "O(1) fixa, O(depth) adaptativa",
  },
  example: { title: "Área do seno e de um quarto de círculo", code: example },
  visuals: [
    {
      kind: "steps",
      title: "A integral de x⁴ em [0, 2], que vale 6.4",
      caption:
        "A adaptativa compara uma parábola com duas e corrige por um quinze avos da diferença.",
      columns: ["parábolas", "soma", "erro"],
      rows: [
        { cells: ["1", "6.667", "0.267"] },
        { cells: ["2", "6.417", "0.017"] },
        { cells: ["corrigida", "6.400", "0"] },
      ],
    },
  ],
  pitfalls: [
    "a adaptativa devolve 0 ou ignora um trecho → picos estreitos caem entre os cinco primeiros pontos → divida o intervalo antes ou use a versão fixa com `n` grande",
    "converge devagar ou erra na terceira casa → descontinuidade ou quina dentro do intervalo → separar a integral nesses pontos",
    "tempo estourado na adaptativa → `eps` menor que o ruído do `double`, que força a profundidade máxima → relaxe `eps` ou reduza `depth`",
  ],
  stress: "math/simpson-integration.cpp",
};
