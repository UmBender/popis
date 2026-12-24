import type { LibraryDraft } from "../../model";
import code from "./discrete-log.cpp?raw";
import example from "./discrete-log.example.cpp?raw";

export const discreteLog: LibraryDraft = {
  id: "discrete-log",
  group: "math",
  title: "Logaritmo discreto",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "Achar o menor expoente `x` com `a^x ≡ b (mod m)`, inclusive com `m` composto.",
  whenNot:
    "O expoente é conhecido e falta a potência: use `pow-mod`. `m` acima de 2^31: o produto estoura `long long`.",
  io: "Entrada: `a`, `b` e `m` com `1 <= m < 2^31`; `a` e `b` são reduzidos módulo `m`.\nSaída: o menor `x >= 0`, ou -1 se não existe.\nBordas: `b = 1` dá 0; `m = 1` dá 0; `0^0` vale 1.\nEfeitos: nenhum; aloca uma tabela de O(√m) entradas por chamada.",
  complexity: { time: "O(√m) esperado", memory: "O(√m)" },
  example: { title: "Primo, composto e sem resposta", code: example },
  visuals: [
    {
      kind: "steps",
      title: "2^x ≡ 3 (mod 11)",
      caption: "n = 4: o passo gigante 2^8 bate com o passo pequeno j = 0, então x = 2·4 − 0 = 8.",
      columns: ["passo", "valores"],
      rows: [
        { cells: ["passos pequenos b·2^j", "j = 0..3: 3, 6, 1, 2"] },
        { cells: ["passo gigante i = 1", "2^4 = 5: não está na tabela"] },
        { cells: ["passo gigante i = 2", "2^8 = 3: está em j = 0"] },
        { cells: ["resposta", "x = i·n − j = 8"] },
      ],
    },
  ],
  pitfalls: [
    "-1 onde há resposta → assumir `a` e `m` coprimos num BSGS comum → retire os fatores comuns antes, como o template faz",
    "resposta que não é a menor → guardar na tabela o primeiro `j` de um valor repetido → guarde o maior `j`",
    "tempo estourado com muitas consultas → a tabela é refeita a cada chamada → para mesma base e módulo, monte-a uma vez",
  ],
  verify: "https://judge.yosupo.jp/problem/discrete_logarithm_mod",
  stress: "math/discrete-log.cpp",
};
