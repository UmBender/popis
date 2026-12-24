import type { LibraryDraft } from "../../model";
import code from "./treap.cpp?raw";
import example from "./treap.example.cpp?raw";

export const treap: LibraryDraft = {
  id: "treap",
  group: "structures",
  title: "Treap implícita",
  archetype: "structure",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-23",
  code,
  when: "Uma sequência que muda de forma: inserir e remover no meio, inverter trechos e somar intervalos, tudo em O(log n). A posição é a chave, calculada pelos tamanhos das subárvores.",
  whenNot:
    "Se o tamanho é fixo e nada se move, use `lazy-segtree`, mais rápida e mais simples. Só inserir e remover nas pontas pede um `deque`.",
  io: "Entrada: um `vector<T>` inicial (ou nada); posições a partir de 0 e intervalos `[l, r)`.\nSaída: `sum(l, r)` devolve a soma do trecho; `size()` e `values()` descrevem a sequência atual.\nBordas: `insert` aceita `0 <= i <= size()`, `erase` pede `0 <= i < size()`; trecho vazio soma `T{}`; a soma precisa ser comutativa.\nEfeitos: todas as operações, inclusive `sum` e `values`, reorganizam nós e marcas internas.",
  complexity: {
    time: "O(log n) esperado por operação; O(n log n) para construir; O(n) em `values()`",
    memory: "O(n); nós removidos são reaproveitados",
  },
  example: { title: "Inverter, inserir e remover numa sequência", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "A sequência 1 2 3 4 5 como árvore",
      caption:
        "A ordem em-ordem é a sequência; a forma vem das prioridades sorteadas, que mantêm a altura esperada em O(log n). reverse só marca a raiz do trecho e a troca dos filhos desce quando o nó é visitado.",
      diagram: {
        type: "tree",
        nodes: [
          { id: "c", label: "3 (soma 15)" },
          { id: "b", label: "2 (soma 3)", parent: "c", side: "left" },
          { id: "e", label: "5 (soma 9)", parent: "c", side: "right" },
          { id: "a", label: "1", parent: "b", side: "left" },
          { id: "d", label: "4", parent: "e", side: "left" },
        ],
      },
    },
  ],
  pitfalls: [
    "trecho invertido aparece sem inverter → leu filhos sem aplicar a marca → chame `push` antes de descer",
    "soma errada depois de inverter → a operação depende da ordem → guarde também a soma no sentido contrário",
    "tempo linear com entrada adversária → prioridades previsíveis → troque a seed do `mt19937_64` por uma do relógio",
  ],
  verify: "https://judge.yosupo.jp/problem/range_reverse_range_sum",
  stress: "structures/treap.cpp",
};
