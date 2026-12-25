import type { LibraryDraft } from "../../model";
import code from "./persistent-treap.cpp?raw";
import example from "./persistent-treap.example.cpp?raw";

export const persistentTreap: LibraryDraft = {
  id: "persistent-treap",
  group: "structures",
  title: "Sequência persistente",
  archetype: "structure",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-25",
  code,
  when: "Editar uma sequência por cortes e concatenações guardando as versões antigas: voltar no tempo, ramificar, ou copiar e colar trechos, inclusive da própria sequência.",
  whenNot:
    "Sem versões antigas e sem copiar trechos, use `treap`: gasta menos memória e tem atualização preguiçosa. Se o texto nunca muda, um vetor com hash resolve.",
  io: "Entrada: `build(a)` devolve a versão com os elementos de `a`; a versão 0 é a vazia.\nSaída: `split(t, k)` devolve os `k` primeiros e o resto, `merge(a, b)` a concatenação; `get(t, i)`, `size(t)` e `values(t)` leem uma versão.\nBordas: `split` com `k <= 0` ou `k >= size(t)` deixa um lado vazio; `get` exige `0 <= i < size(t)`; o tamanho precisa caber em `int`.\nEfeitos: nenhuma operação muda uma versão que já existe; só cria nós.",
  complexity: {
    time: "O(log n) esperado por `split`, `merge` e `get`; O(n) para `build` e `values`",
    memory: "O(log n) por operação de `split` ou `merge`, mais O(n) do `build`",
  },
  example: { title: "Rotação, cópia de um trecho e versões", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "Duas versões dividem nós",
      caption:
        "A versão nova copia só o caminho da raiz até a mudança e aponta para as subárvores antigas. A raiz do merge é escolhida por tamanho: uma prioridade guardada se repetiria ao colar um trecho em si mesmo e a árvore degeneraria.",
      diagram: {
        type: "tree",
        nodes: [
          { id: "1", label: "v1: b" },
          { id: "2", label: "a", parent: "1", side: "left" },
          { id: "3", label: "c (v0)", parent: "1", side: "right" },
          { id: "4", label: "d", parent: "3", side: "right" },
        ],
      },
    },
  ],
  pitfalls: [
    "memória estourada → cada `split` e `merge` cria O(log n) nós → estime operações × 4 log n e use um `T` pequeno",
    "árvore degenerada ao duplicar → prioridade fixa por nó se repete → mantenha a escolha por tamanho",
    "`size` negativo → concatenar uma versão com ela mesma dobra o tamanho → corte para o limite do enunciado",
    "resultado perdido → `split` e `merge` não mudam `t` → guarde a raiz devolvida",
  ],
  verify: "https://judge.yosupo.jp/problem/persistent_queue",
  stress: "structures/persistent-treap.cpp",
};
