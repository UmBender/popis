import type { LibraryDraft } from "../../model";
import code from "./pow-mod.cpp?raw";
import example from "./pow-mod.example.cpp?raw";

export const powMod: LibraryDraft = {
  id: "pow-mod",
  group: "math",
  title: "Exponenciação modular",
  archetype: "math",
  origin: "math/powm.cpp",
  author: "Gustavo Bender",
  date: "2026-12-19",
  code,
  when: "`b^e mod m` com expoente grande, ou inverso módulo primo por Fermat.",
  whenNot:
    "Com `ModInt` no código, use `pow`. Para inverso com módulo composto, use `invMod`. Módulo a partir de `2^31` estoura o produto.",
  io: "Entrada: `b` de qualquer sinal, `e >= 0`, `1 <= mod < 2^31` (padrão 998244353).\nSaída: `b^e mod mod` em `[0, mod)`.\nBordas: `e = 0` dá `1 % mod`; expoente negativo não é aceito.\nEfeitos: nenhum.",
  complexity: { time: "O(log e)", memory: "O(1)" },
  example: { title: "Potências e um inverso", code: example },
  visuals: [
    {
      kind: "steps",
      title: "3^13 mod 1000, com 13 = 1101 em binário",
      caption: "Lê um bit de e por vez: se é 1, multiplica r por b; depois eleva b ao quadrado.",
      columns: ["e", "bit", "b usado", "r depois"],
      rows: [
        { cells: ["13", "1", "3", "3"] },
        { cells: ["6", "0", "9", "3"] },
        { cells: ["3", "1", "81", "243"] },
        { cells: ["1", "1", "561", "323"] },
      ],
    },
  ],
  pitfalls: [
    "resultado negativo ou errado → módulo grande faz `b * b` estourar → mantenha `mod < 2^31`",
    "inverso errado → Fermat usado com módulo composto → use `invMod` do verbete de inverso modular",
    "o programa não termina → `e` negativo nunca chega a zero com `>>=` → passe só `e >= 0`",
  ],
  stress: "math/pow-mod.cpp",
};
