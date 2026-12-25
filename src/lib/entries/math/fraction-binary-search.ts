import type { LibraryDraft } from "../../model";
import code from "./fraction-binary-search.cpp?raw";
import example from "./fraction-binary-search.example.cpp?raw";

export const fractionBinarySearch: LibraryDraft = {
  id: "fraction-binary-search",
  group: "math",
  title: "Busca binária em frações",
  archetype: "math",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "Achar a menor fração `p/q` de `[0, 1]`, com `q` limitado, que cumpre um predicado monótono: desce a árvore de Stern-Brocot com saltos exponenciais, tudo exato, sem `double`.",
  whenNot:
    "Se a resposta é um inteiro, use `binary-search`. Para aproximar um real já conhecido em ponto flutuante, use `continued-fractions`.",
  io: "Entrada: `pred(p, q)`, falso antes do limiar e verdadeiro dele em diante, e `1 ≤ n ≤ 1e18`.\nSaída: o par `(p, q)` irredutível.\nBordas: `(0, 1)` se o zero já cumpre; `(1, 0)` se nem `1/1` cumpre.\nEfeitos: chama `pred` só com frações de `[0, 1]`.",
  complexity: { time: "O(log n) avaliações", memory: "O(1)" },
  example: { title: "A raiz de 1/2 por cima, só com inteiros", code: example },
  visuals: [
    {
      kind: "steps",
      title: "menor p/q ≥ 2/7 com q ≤ 10",
      caption:
        "a/b é sempre falso e c/d verdadeiro. Cada lado anda o máximo possível em direção ao outro, até b + d passar de n.",
      columns: ["passo", "a/b", "c/d"],
      rows: [
        { cells: ["início", "0/1", "1/1"] },
        { cells: ["a/b anda 0 vezes", "0/1", "1/1"] },
        { cells: ["c/d anda 2 vezes", "0/1", "1/3"] },
        { cells: ["a/b anda 1 vez", "1/4", "1/3"] },
        { cells: ["c/d anda 1 vez", "1/4", "2/7"] },
        { cells: ["b + d = 11 > 10", "1/4", "2/7"] },
      ],
    },
  ],
  pitfalls: [
    "resposta errada perto do limiar → `pred` calculado em `double` → compare por produto cruzado, em inteiros",
    "estouro dentro de `pred` → `p` e `q` chegam até 1e18 → multiplique em `__int128`",
    "resposta acima de 1 → a busca cobre só `[0, 1]` → desloque a parte inteira para dentro do predicado",
  ],
  stress: "math/fraction-binary-search.cpp",
};
