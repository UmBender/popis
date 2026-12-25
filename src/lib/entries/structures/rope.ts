import type { LibraryDraft } from "../../model";
import code from "./rope.cpp?raw";
import example from "./rope.example.cpp?raw";

export const rope: LibraryDraft = {
  id: "rope",
  group: "structures",
  title: "Rope",
  archetype: "structure",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-25",
  code,
  when: "Cortar, colar, mover e concatenar trechos de uma sequência longa, ou manter versões antigas dela.",
  whenNot:
    "Sem agregado por trecho nem inversão: para soma, mínimo ou inverter um intervalo, use `treap`. Se só há acesso e troca no fim, use `vector`.",
  io: "Entrada: elementos de `T`; posições a partir de 0.\nSaída: `at(i)` lê o elemento; `substr(pos, quantidade)` devolve outra rope.\nBordas: `substr` e `erase` recebem quantidade, e não fim; `pos + quantidade` não passa de `size()`.\nEfeitos: a cópia é O(1) e compartilha os nós; editar uma não muda a outra.",
  complexity: {
    time: "O(log n) por edição e acesso, O(1) para copiar, com constante alta",
    memory: "O(n), mais O(log n) por edição",
  },
  example: { title: "Cortar, colar e guardar versão", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "Cortar e colar é trocar nós",
      caption:
        "A rope é uma árvore de concatenações: para mover 1 2 3 para o fim, `substr(1, 3)` pega o trecho, `erase(1, 3)` o tira e `insert(size(), cut)` o cola. Os nós são compartilhados com as versões antigas.",
      diagram: {
        type: "tree",
        nodes: [
          { id: "r", label: "045123" },
          { id: "a", label: "045", parent: "r", side: "left" },
          { id: "b", label: "123", parent: "r", side: "right" },
        ],
      },
    },
  ],
  pitfalls: [
    "trecho do tamanho errado → `substr` e `erase` recebem quantidade, não o fim → passe `r - l` para o intervalo `[l, r)`",
    "tempo estourado com muitas leituras → a constante alta da rope pesa no `at` → leia com o iterador ou copie para um `vector`",
    "um só elemento vindo de `substr(pos)` → a quantidade padrão é 1 → passe sempre os dois argumentos",
    "elemento inserido no lugar errado → `insert(pos, x)` insere antes de `pos` → para o fim, passe `size()` ou use `push_back`",
  ],
  stress: "structures/rope.cpp",
};
