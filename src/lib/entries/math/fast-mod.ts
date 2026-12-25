import type { LibraryDraft } from "../../model";
import code from "./fast-mod.cpp?raw";
import example from "./fast-mod.example.cpp?raw";

export const fastMod: LibraryDraft = {
  id: "fast-mod",
  group: "math",
  title: "Redução rápida de módulo",
  archetype: "math",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "O módulo só é conhecido em execução e há muitas reduções com o mesmo `m`: cada uma vira duas multiplicações (Barrett) em vez de uma divisão.",
  whenNot:
    "Com módulo constante no código o compilador já troca a divisão por multiplicação: use `%`. O ganho só aparece com muitas reduções.",
  io: "Entrada: `m ≥ 1` no construtor; `a` qualquer valor de 64 bits sem sinal.\nSaída: `a mod m`, sempre em `[0, m)`.\nBordas: `m = 1` dá sempre 0.\nEfeitos: nenhum.",
  complexity: { time: "O(1) por redução", memory: "O(1)" },
  example: { title: "Um milhão de reduções com o módulo lido em execução", code: example },
  visuals: [
    {
      kind: "steps",
      title: "reduce(100) com m = 7",
      caption:
        "inv = ⌊(2^64 − 1)/m⌋ faz o papel de 1/m; o quociente estimado é exato ou um a menos.",
      columns: ["conta", "valor"],
      rows: [
        { cells: ["q = ⌊inv·100 / 2^64⌋", "14"] },
        { cells: ["r = 100 − 14·7", "2"] },
        { cells: ["r ≥ 7? não", "2"] },
      ],
    },
  ],
  pitfalls: [
    "resultado errado com negativos → o argumento é sem sinal → some `m` antes de reduzir uma diferença",
    "produto estourado antes da redução → `x*y` passa de 64 bits quando `m > 2^32` → mantenha `m` até 2^32 ou use `__int128`",
    "sem ganho nenhum → o `FastMod` é construído a cada conta → construa uma vez por módulo",
  ],
  stress: "math/fast-mod.cpp",
};
