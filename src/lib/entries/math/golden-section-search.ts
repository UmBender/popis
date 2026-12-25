import type { LibraryDraft } from "../../model";
import code from "./golden-section-search.cpp?raw";
import example from "./golden-section-search.example.cpp?raw";

export const goldenSectionSearch: LibraryDraft = {
  id: "golden-section-search",
  group: "math",
  title: "Busca da seção áurea",
  archetype: "math",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-25",
  code,
  when: "Minimizar uma função de uma variável real que só desce e depois só sobe, quando cada avaliação é cara ou a derivada não é conhecida.",
  whenNot:
    "Domínio inteiro: use `ternary-search`. Função com vários vales: divida o intervalo ou use `hill-climbing` de vários pontos.",
  io: "Entrada: o intervalo fechado `[lo, hi]` de reais e `f` unimodal.\nSaída: o `x` do mínimo; para o máximo, passe `-f`.\nBordas: mínimo numa ponta devolve um `x` colado nela.\nEfeitos: `f` é chamada 102 vezes, só no interior do intervalo.",
  complexity: { time: "O(1): 100 passos, uma avaliação cada", memory: "O(1)" },
  example: { title: "Mínimo de x + 4/x", code: example },
  visuals: [
    {
      kind: "steps",
      title: "Os três primeiros passos em [0, 10]",
      caption: "O ponto interior que sobra é reaproveitado: só o outro é calculado.",
      columns: ["lo", "hi", "x", "y", "fica"],
      rows: [
        { cells: ["0", "10", "3.82", "6.18", "[0, 6.18]"] },
        { cells: ["0", "6.18", "2.36", "3.82", "[0, 3.82]"] },
        { cells: ["0", "3.82", "1.46", "2.36", "[1.46, 3.82]"] },
      ],
    },
  ],
  pitfalls: [
    "resposta longe do mínimo → um platô fora do mínimo empata `f(x)` e `f(y)` e descarta o lado certo → só use com função estritamente unimodal",
    "`x` certo só até umas 8 casas → perto do mínimo `f` é quase constante, a precisão em `x` é de cerca de √eps → compare o valor de `f`, ou busque o zero da derivada",
    "resultado diferente a cada intervalo → a função tem mais de um vale → separe o domínio em trechos unimodais",
  ],
  stress: "math/golden-section-search.cpp",
};
