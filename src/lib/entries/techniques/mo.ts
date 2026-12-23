import type { LibraryDraft } from "../../model";
import code from "./mo.cpp?raw";
import example from "./mo.example.cpp?raw";

export const mo: LibraryDraft = {
  id: "mo",
  group: "techniques",
  title: "Algoritmo de Mo",
  archetype: "algorithm",
  origin: "dsa/mo-queries.cpp",
  author: "Gustavo Bender",
  date: "2026-12-22",
  code,
  when: "Muitas consultas sobre intervalos `[l, r)`, todas conhecidas antes (offline), com uma resposta fácil de manter quando um elemento entra ou sai da janela, como o número de valores distintos.",
  whenNot:
    "Se a operação tem segment tree (soma, mínimo, gcd), use a árvore: é O(log n) por consulta e responde online. Se há atualizações entre as consultas, este código não serve: precisa do Mo com atualizações ou de outra estrutura.",
  io: "Entrada: as consultas `[l, r)` com `0 <= l <= r <= n`, o `n` e os callbacks `add(i)`, `remove(i)` e `answer(qi)`; há uma forma com os lados esquerdo e direito separados.\nSaída: nenhuma; `answer(qi)` é chamado uma vez por consulta, com a janela igual a `qs[qi]`.\nBordas: consulta vazia (`l == r`) é respondida com a janela vazia.\nEfeitos: os callbacks mudam o estado de quem chama; `qs` não muda.",
  complexity: { time: "O(n√q + q log q), com add e remove O(1)", memory: "O(q)" },
  example: { title: "Valores distintos em cada intervalo", code: example },
  visuals: [
    {
      kind: "steps",
      title: "A janela em três consultas sobre 1 2 1 3 2 2 4",
      caption:
        "A janela primeiro cresce e depois encolhe, então nunca fica com tamanho negativo. Cada passo de uma ponta é uma chamada de add ou remove.",
      columns: ["consulta", "entram (índices)", "saem (índices)", "janela", "distintos"],
      rows: [
        { cells: ["[0,3)", "0 1 2", "", "1 2 1", "2"] },
        { cells: ["[2,6)", "3 4 5", "0 1", "1 3 2 2", "3"] },
        { cells: ["[0,7)", "1 0 6", "", "1 2 1 3 2 2 4", "4"] },
      ],
    },
  ],
  pitfalls: [
    "respostas trocadas entre consultas → `answer` segue a ordem de Mo, não a da entrada → guarde em `ans[qi]`",
    "o último elemento de cada intervalo fica de fora → o intervalo é `[l, r)` → para `[l, r]` fechado, passe `r + 1`",
    "tempo estourado → `add` e `remove` com `set` ou `map` custam O(log n) em cada passo → comprima os valores e conte num vetor",
    "resultado errado quando a ordem dos elementos importa → a forma de 3 funções não diz de que lado o elemento entra → use a de 5 funções",
  ],
  verify: "https://www.spoj.com/problems/DQUERY/",
  stress: "techniques/mo.cpp",
};
