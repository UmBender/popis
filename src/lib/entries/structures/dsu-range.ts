import type { LibraryDraft } from "../../model";
import code from "./dsu-range.cpp?raw";
import example from "./dsu-range.example.cpp?raw";

export const dsuRange: LibraryDraft = {
  id: "dsu-range",
  group: "structures",
  title: "DSU de intervalos paralelos",
  archetype: "structure",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "Cada operação impõe que dois trechos do mesmo tamanho sejam iguais posição a posição: `a + i` com `b + i` para todo `i < len`. Aparece em problemas de strings com substrings iguais ou palíndromas (com a string invertida concatenada).",
  whenNot:
    "Para uniões avulsas, de um par por vez, use `dsu`, que gasta O(n) de memória. Se só importa comparar trechos de uma string já conhecida, use hashing.",
  io: "Entrada: `n` posições de 0 a `n - 1`; operações `(a, b, len)` com os dois trechos dentro de `[0, n)`.\nSaída: `f(x, y)` a cada união efetiva (`x` continua representante, `y` é absorvido); `find(x)` e `same(x, y)`.\nBordas: `len = 0` não faz nada; os trechos podem se sobrepor.\nEfeitos: os representantes mudam; somam-se os dados de `y` nos de `x` dentro de `f`.",
  complexity: {
    time: "O(n log n) uniões no total, mais O(1) buscas por chamada",
    memory: "O(n log n)",
  },
  example: {
    title: "Forçar período 3 em uma string de 8 letras",
    code: example,
  },
  visuals: [
    {
      kind: "diagram",
      title: "Um bloco e suas metades",
      caption:
        "Há um DSU por potência de 2. Um trecho de comprimento 5 é coberto por dois blocos de 4, que podem se sobrepor. Unir dois blocos que ainda estavam separados desce para as duas metades, até as posições; se já estavam unidos, para ali.",
      diagram: {
        type: "tree",
        nodes: [
          { id: "a", label: "bloco [0,4)" },
          { id: "b", label: "[0,2)", parent: "a", side: "left" },
          { id: "c", label: "[2,4)", parent: "a", side: "right" },
          { id: "d", label: "0", parent: "b", side: "left" },
          { id: "e", label: "3", parent: "c", side: "right" },
        ],
      },
    },
  ],
  pitfalls: [
    "memória estoura → são cerca de n log n inteiros → para n = 10⁶ confira o limite de memória",
    "contagem de componentes errada → contou chamadas de `unite` em vez de uniões → atualize os dados só dentro de `f`",
    "acesso fora do vetor → um dos trechos passa de `n` → garanta `a + len ≤ n` e `b + len ≤ n`",
  ],
  verify: "https://judge.yosupo.jp/problem/range_parallel_unionfind",
  stress: "structures/dsu-range.cpp",
};
