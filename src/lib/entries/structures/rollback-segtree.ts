import type { LibraryDraft } from "../../model";
import code from "./rollback-segtree.cpp?raw";
import example from "./rollback-segtree.example.cpp?raw";

export const rollbackSegtree: LibraryDraft = {
  id: "rollback-segtree",
  group: "structures",
  title: "Segment tree com rollback",
  archetype: "structure",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code: code,
  when: "Aplicar `chmax` em intervalos e depois desfazer em ordem de pilha, como na divisão e conquista no tempo.",
  whenNot: "Sem desfazer, use `lazy-segtree`.",
  io: "Entrada: o vetor inicial em `long long`.\nSaída: `min(l, r)` sobre `[l, r)`.\nBordas: intervalo vazio dá `LLONG_MAX` e `chmax` não muda nada.\nEfeitos: a consulta é `const` e não escreve no histórico; `rollback(s)` desfaz tudo depois de `snapshot()`.",
  complexity: {
    time: "O(log n) por operação; `rollback` custa o que foi escrito",
    memory: "O(n) mais O(log n) nós salvos por atualização ainda não desfeita",
  },
  example: { title: "Desfazer até um ponto salvo", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "chmax(0, 2, 3) em 5 1 4 2",
      caption:
        "O histórico guarda o valor e a marca antigos de cada nó escrito; rollback os devolve.",
      diagram: {
        type: "tree",
        nodes: [
          { id: "1", label: "2", note: "antes: 1", tone: "accent" },
          { id: "2", label: "3", parent: "1", side: "left", note: "antes: 1", tone: "accent" },
          { id: "3", label: "2", parent: "1", side: "right", note: "igual", tone: "muted" },
        ],
      },
    },
  ],
  pitfalls: [
    "mínimo errado depois de `rollback` → a marca do nó não foi salva junto do valor → guarde os dois no histórico",
    "`rollback` para um ponto já desfeito não faz sentido → `snapshot` é a altura da pilha → volte só em ordem de pilha",
  ],
  stress: "structures/rollback-segtree.cpp",
};
