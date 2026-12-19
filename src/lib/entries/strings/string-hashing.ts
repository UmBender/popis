import type { LibraryDraft } from "../../model";
import code from "./string-hashing.cpp?raw";
import example from "./string-hashing.example.cpp?raw";

export const stringHashing: LibraryDraft = {
  id: "string-hashing",
  group: "strings",
  title: "Hashing de string",
  archetype: "structure",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-19",
  code,
  when: "Muitas comparações de substrings, maior prefixo comum com busca binária, contar substrings distintas com um `set`.",
  whenNot:
    "Para um padrão em um texto, o KMP ou a função Z são exatos e lineares; se colisão não é aceitável, use um deles ou sufixos ordenados.",
  io: "Entrada: uma `string`; qualquer byte vale, inclusive `\\0`.\nSaída: `get(l, r)` é o hash de `s[l, r)`; `lcpLength` é o maior prefixo comum de dois sufixos.\nBordas: `get(l, l) = 0`; índices fora da faixa não são checados.\nEfeitos: a base é sorteada uma vez por execução; hashes não valem entre execuções.",
  complexity: {
    time: "O(n) para construir, O(1) por `get`, O(log n) por `lcpLength`",
    memory: "O(n)",
  },
  example: { title: "Comparando trechos", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "Os prefixos h de abc, na base B",
      caption: "get(1, 3) = h[3] - h[1]·B² = bB + c, o hash de bc sozinha.",
      diagram: {
        type: "memory",
        cells: [
          { value: "0", label: "h[0]" },
          { value: "a", label: "h[1]" },
          { value: "aB+b", label: "h[2]" },
          { value: "aB²+bB+c", label: "h[3]" },
        ],
      },
    },
  ],
  pitfalls: [
    "trechos iguais dão hashes diferentes → comparar `h[r]` direto, sem descontar o prefixo → use `get(l, r)`",
    "resposta errada só no juiz → base fixa ou módulo `2^64`, que têm entradas anti-hash → mantenha a base sorteada e o módulo primo",
  ],
  stress: "strings/string-hashing.cpp",
};
