import type { LibraryDraft } from "../../model";
import code from "./lyndon.cpp?raw";
import example from "./lyndon.example.cpp?raw";

export const lyndon: LibraryDraft = {
  id: "lyndon",
  group: "strings",
  title: "Fatoração de Lyndon",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "Quebrar uma string em palavras de Lyndon (menores que todos os seus sufixos próprios): acha o menor sufixo, que é o último fator, e ajuda com períodos de prefixos. A menor rotação de `s` começa no início de um dos fatores de `s + s`.",
  whenNot:
    "Se você só quer a menor rotação, use `min-rotation`; para ordenar todos os sufixos, use `suffix-array`.",
  io: "Entrada: `s` é uma `string`, comparada caractere a caractere (use ASCII).\nSaída: os inícios dos fatores, a partir de 0, com `n` no fim: o fator `i` é o intervalo semiaberto `[f[i], f[i + 1])`. Os fatores vêm em ordem não crescente, e essa fatoração é única.\nBordas: a string vazia não tem fatores e devolve `{0}`; letras iguais viram um fator cada.\nEfeitos: nenhum; `s` não é alterado.",
  complexity: { time: "O(n), com no máximo 4n comparações", memory: "O(n) para a resposta" },
  example: { title: "Fatores e menor sufixo de banana", code: example },
  visuals: [
    {
      kind: "steps",
      title: "Duval em banana",
      caption:
        "Lê enquanto o trecho repete uma palavra de Lyndon e então emite as repetições inteiras.",
      columns: ["i", "trecho lido", "período j − k", "fatores"],
      rows: [
        { cells: ["0", "b", "1", "b"] },
        { cells: ["1", "anana", "2", "an, an"] },
        { cells: ["5", "a", "1", "a"] },
      ],
    },
  ],
  pitfalls: [
    "fator faltando ou repetições coladas → emitir um fator só quando o trecho repete a palavra várias vezes → emita enquanto `i <= k`",
    "fatores errados com letras iguais → parar em `s[k] < s[j]` e esquecer o igual → continue com `s[k] <= s[j]` e avance `k` no empate",
    "último fator fora do resultado ao percorrer → o laço vai até `f.size()` e lê além do fim → os fatores são os pares vizinhos, `i + 1 < f.size()`",
    "menor rotação com índice alto em string periódica → `s + s` repete o mesmo fator várias vezes → use `min-rotation`, que devolve o menor índice",
  ],
  stress: "strings/lyndon.cpp",
};
