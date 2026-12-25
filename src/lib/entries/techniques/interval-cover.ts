import type { LibraryDraft } from "../../model";
import code from "./interval-cover.cpp?raw";
import example from "./interval-cover.example.cpp?raw";

export const intervalCover: LibraryDraft = {
  id: "interval-cover",
  group: "techniques",
  title: "Cobertura por intervalos",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-25",
  code,
  when: "Cobrir um trecho `[l, r)` com o menor número de intervalos. Guloso: entre os que começam até onde já está coberto, escolha o que vai mais distante.",
  whenNot:
    "Se cada intervalo tem um custo, é caminho mínimo ou DP sobre as pontas. Para o maior número de intervalos disjuntos, ordene pelo fim.",
  io: "Entrada: o alvo `{l, r}` e intervalos `{a, b}`, todos semiabertos.\nSaída: os índices escolhidos, da esquerda para a direita, ou vazio (`nullopt`) se sobra um buraco.\nBordas: alvo vazio (`r <= l`) pede zero intervalos, um vetor vazio; `[a, b)` e `[b, c)` se encostam sem buraco.\nEfeitos: nenhum.",
  complexity: { time: "O(n log n)", memory: "O(n)" },
  example: { title: "Cobrir [0, 10) e tentar [0, 11)", code: example },
  visuals: [
    {
      kind: "steps",
      title: "Cobrir [0, 10) com [0,3) [2,5) [1,7) [6,10) [8,10)",
      columns: ["coberto", "começam até ali", "escolhido"],
      rows: [
        { cells: ["[0, 0)", "[0,3)", "[0,3)"] },
        { cells: ["[0, 3)", "[1,7) [2,5)", "[1,7)"] },
        { cells: ["[0, 7)", "[6,10)", "[6,10)"] },
      ],
    },
  ],
  pitfalls: [
    "resposta com intervalos a mais → guloso pelo começo mais à esquerda → entre os que já começaram, o de fim mais distante",
    "`[0, 2)` e `[3, 5)` aceitos como cobertura → comparar com `covered + 1` → o buraco de um ponto é real: exija `a <= covered`",
    "`*` de um `nullopt` → não testar se deu certo → teste o `optional` antes de usar",
  ],
  stress: "techniques/interval-cover.cpp",
};
