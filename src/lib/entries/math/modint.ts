import type { LibraryDraft } from "../../model";
import code from "./modint.cpp?raw";
import example from "./modint.example.cpp?raw";

export const modint: LibraryDraft = {
  id: "modint",
  group: "math",
  title: "Aritmética modular (ModInt)",
  archetype: "math",
  origin: "math/modint.cpp",
  author: "Gustavo Bender",
  date: "2026-12-19",
  code,
  when: "Contas com resposta módulo `m`: contagens, DPs e combinatória, sem escrever `% mod` em cada linha.",
  whenNot:
    "Para uma única potência, `powMod` basta. Módulo de 64 bits não cabe: use `mulMod64` do verbete de fatoração.",
  io: "Entrada: `ModInt<M>` com `1 <= M < 2^31`, ou `ModInt<0>` com `setMod(m)`; inteiros de qualquer sinal.\nSaída: valor em `[0, m)` por `val()` ou `<<`.\nBordas: `inv()` devolve 0 quando `gcd(val, m) != 1`; `pow` aceita expoente negativo.\nEfeitos: `setMod` muda o módulo de todos os valores do mesmo tipo.",
  complexity: { time: "O(1) para + - *, O(log m) para inv e /, O(log e) para pow", memory: "O(1)" },
  example: { title: "Operações módulo 7", code: example },
  visuals: [
    {
      kind: "steps",
      title: "a = 5 e b = -3, que vira 4, módulo 7",
      caption: "O resultado de cada operação volta para [0, 7).",
      columns: ["operação", "nos inteiros", "mod 7"],
      rows: [
        { cells: ["a + b", "9", "2"] },
        { cells: ["a - b", "1", "1"] },
        { cells: ["a * b", "20", "6"] },
        { cells: ["a / b = a * inv(b)", "5 * 2 = 10", "3"] },
      ],
    },
  ],
  pitfalls: [
    "divisão devolve 0 → o divisor não é coprimo com o módulo → use módulo primo ou confira o `gcd`",
    "valores antigos ficam errados → `setMod` chamado depois de criar os valores → defina o módulo antes de qualquer conta",
  ],
  stress: "math/modint.cpp",
};
