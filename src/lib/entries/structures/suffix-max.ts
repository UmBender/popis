import type { LibraryDraft } from "../../model";
import code from "./suffix-max.cpp?raw";
import example from "./suffix-max.example.cpp?raw";

export const suffixMax: LibraryDraft = {
  id: "suffix-max",
  group: "structures",
  title: "Máximo de sufixo dinâmico",
  archetype: "structure",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-25",
  code,
  when: "Inserir pares (chave, valor) e perguntar o maior valor com chave maior ou igual a `k`.",
  whenNot: "Para um intervalo qualquer de chaves, ou quando os valores diminuem, use `segtree`.",
  io: "Entrada: pares por `add(k, v)`.\nSaída: `query(k)`, um `optional<V>` com o maior valor de chave maior ou igual a `k`.\nBordas: vazio ou sem chave a partir de `k` devolve `nullopt`; para máximo de prefixo, negue a chave.\nEfeitos: guarda no `map` só a fronteira de Pareto e apaga os pares dominados.",
  complexity: {
    time: "O(log n) amortizado por `add` (cada par é removido no máximo uma vez), O(log n) por consulta",
    memory: "O(n)",
  },
  example: { title: "Fronteira de Pareto", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "A fronteira depois de add(5, 6)",
      caption:
        "Chaves 1, 5 e 7: os valores só caem, e a resposta é o da primeira chave ≥ k. O par (3, 4) foi apagado.",
      diagram: {
        type: "memory",
        cells: [{ value: "9" }, { value: "6" }, { value: "2" }],
        ranges: [
          { from: 0, to: 1, label: "k=1", position: "top", halfOpen: true },
          { from: 1, to: 2, label: "k=5", position: "bottom", halfOpen: true },
          { from: 2, to: 3, label: "k=7", position: "top", halfOpen: true },
        ],
      },
    },
  ],
  pitfalls: [
    "resposta de prefixo errada → a estrutura responde sufixos → negue a chave em `add` e em `query`",
    "crash ao ler a resposta → `*query(k)` sem nenhuma chave a partir de `k` → teste o `optional` antes",
  ],
  stress: "structures/suffix-max.cpp",
};
