import type { LibraryDraft } from "../../model";
import code from "./concat-hash.cpp?raw";
import example from "./concat-hash.example.cpp?raw";

export const concatHash: LibraryDraft = {
  id: "concat-hash",
  group: "strings",
  title: "Hash que concatena",
  archetype: "structure",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "Comparar strings montadas por pedaços: é um monoide (`ConcatHash()` neutro e `+` associativo), então serve de valor de uma `segtree` ou treap sobre um texto com letra que muda.",
  whenNot:
    "Se a string é fixa, `string-hashing` compara qualquer trecho em O(1) sem árvore. Para ordenar sufixos ou contar substrings, use `suffix-array`.",
  io: "Entrada: cada letra vira `ConcatHash(c)` e os pedaços se juntam com `a + b`.\nSaída: `h`, o hash módulo 2^61 − 1; `pw`, a base elevada ao comprimento; `len`, o comprimento. `==` compara `len` e `h`.\nBordas: `ConcatHash()` é a string vazia; qualquer byte vale como letra.\nEfeitos: a base aleatória é sorteada uma vez por execução.",
  complexity: {
    time: "O(1) por concatenação e comparação",
    memory: "O(1) por valor: três inteiros",
  },
  example: { title: "Montar abracadabra por pedaços", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "abra como concatenação",
      caption:
        "Cada nó de uma `segtree` guarda o hash do trecho: o pai é o filho esquerdo mais o direito.",
      diagram: {
        type: "tree",
        nodes: [
          { id: "abra", label: "abra", note: "len 4" },
          { id: "ab", label: "ab", parent: "abra", note: "len 2" },
          { id: "ra", label: "ra", parent: "abra", note: "len 2" },
        ],
      },
    },
    {
      kind: "steps",
      title: "Juntando dois pedaços",
      caption:
        "`h(a + b) = h(a) · pw(b) + h(b)`, tudo módulo 2^61 − 1; `B` é a base e cada letra vale seu byte mais 1.",
      columns: ["valor", "h", "pw", "len"],
      rows: [
        { cells: ["vazio", "0", "1", "0"] },
        { cells: ["a", "98", "B", "1"] },
        { cells: ["b", "99", "B", "1"] },
        { cells: ["a + b", "98 · B + 99", "B²", "2"] },
      ],
    },
  ],
  pitfalls: [
    "hash diferente para a mesma string → a ordem importa: `a + b` não é `b + a` → na `segtree`, junte sempre o filho da esquerda primeiro",
    "colisões forçadas por testes adversários → base fixa no código → mantenha a base aleatória de cada execução",
    "valores de duas execuções não batem → a base muda a cada vez → não grave hashes nem os escreva como constantes",
    "comparação errada entre tamanhos diferentes → só `h` foi comparado → use `==`, que confere também `len`",
    "consulta vazia que estraga o resultado → o neutro tem `pw = 1`, não 0 → use `ConcatHash()` como neutro da árvore",
  ],
  stress: "strings/concat-hash.cpp",
};
