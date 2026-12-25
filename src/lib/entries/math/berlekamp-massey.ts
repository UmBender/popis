import type { LibraryDraft } from "../../model";
import own from "./berlekamp-massey.cpp?raw";
import example from "./berlekamp-massey.example.cpp?raw";
import modint from "./modint.cpp?raw";

export const berlekampMasseyEntry: LibraryDraft = {
  id: "berlekamp-massey",
  group: "math",
  title: "Berlekamp-Massey",
  archetype: "math",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-25",
  code: `${modint}\n${own.replace(/^\/\/ SPDX.*\n/, "")}`,
  when: "Descobrir a recorrência linear de uma sequência calculada por força bruta, para depois saltar até um termo enorme.",
  whenNot:
    "Sequência que não é recorrência linear (ou de ordem maior que metade dos termos conhecidos): o resultado só descreve o prefixo dado. Com módulo composto a divisão pode falhar.",
  io: "Entrada: os primeiros termos `s`, módulo primo; precisa de ao menos `2k` termos para ordem `k`.\nSaída: os `L` coeficientes `c` de `s[i] = c[0] s[i-1] + ... + c[L-1] s[i-L]`, com `L` mínimo (pode terminar em zeros).\nBordas: sequência toda zero devolve vetor vazio.\nEfeitos: nenhum.",
  complexity: { time: "O(n · L), no máximo O(n²)", memory: "O(n)" },
  example: { title: "Fibonacci", code: example },
  visuals: [
    {
      kind: "steps",
      title: "s = 1 2 4 8 16",
      caption: "Só muda a recorrência quando ela erra o termo novo.",
      columns: ["termo", "previsto", "recorrência depois"],
      rows: [
        { cells: ["1", "0", "s[i] = 0 · s[i-1], ordem 1"] },
        { cells: ["2", "0", "s[i] = 2 · s[i-1]"] },
        { cells: ["4", "4", "igual"] },
        { cells: ["8", "8", "igual"] },
        { cells: ["16", "16", "igual"] },
      ],
    },
  ],
  pitfalls: [
    "recorrência que falha em termos novos → poucos termos para a ordem → sempre confira com termos a mais",
    "ordem igual à metade do tamanho → a sequência não se repetiu o bastante → gere mais termos",
  ],
  verify: "https://judge.yosupo.jp/problem/find_linear_recurrence",
  stress: "math/berlekamp-massey.cpp",
};
