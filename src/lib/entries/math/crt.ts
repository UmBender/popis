import type { LibraryDraft } from "../../model";
import code from "./crt.cpp?raw";
import example from "./crt.example.cpp?raw";

export const crt: LibraryDraft = {
  id: "crt",
  group: "math",
  title: "Teorema chinês do resto",
  archetype: "math",
  origin: "math/crt.cpp",
  author: "Gustavo Bender",
  date: "2026-12-19",
  code,
  when: "Juntar congruências `x = r (mod m)`, mesmo com módulos não coprimos: ciclos, calendários, reconstrução por restos.",
  whenNot:
    "Se os módulos são pequenos e a lcm também, testar os valores direto é mais simples. Se a lcm não cabe em `long long`, é preciso inteiro maior.",
  io: "Entrada: pares `(r, m)` com `m >= 1` e resíduos de qualquer sinal, ou dois vetores de mesmo tamanho.\nSaída: `{r, m}` com `0 <= r < m = lcm`.\nBordas: `{0, -1}` se não há solução; sistema vazio dá `{0, 1}`.\nEfeitos: nenhum.",
  complexity: { time: "O(log min(m1, m2)) por par", memory: "O(log min(m1, m2)) de recursão" },
  example: { title: "Três congruências", code: example },
  visuals: [
    {
      kind: "steps",
      title: "x = 2 (mod 3), 3 (mod 5) e 2 (mod 7)",
      caption: "Cada passo mantém x = r + m * t e escolhe o t que satisfaz a congruência nova.",
      columns: ["atual", "nova", "t", "resultado"],
      rows: [
        { cells: ["2 mod 3", "3 mod 5", "2", "8 mod 15"] },
        { cells: ["8 mod 15", "2 mod 7", "1", "23 mod 105"] },
      ],
    },
  ],
  pitfalls: [
    "resposta 0 aceita como solução → o módulo -1 não foi checado → teste `m == -1` antes de usar `r`",
    "valores absurdos → a lcm passou de `long long` → confira os limites dos módulos",
  ],
  stress: "math/crt.cpp",
};
