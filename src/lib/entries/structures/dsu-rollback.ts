import type { LibraryDraft } from "../../model";
import code from "./dsu-rollback.cpp?raw";
import example from "./dsu-rollback.example.cpp?raw";

export const dsuRollback: LibraryDraft = {
  id: "dsu-rollback",
  group: "structures",
  title: "DSU com rollback",
  archetype: "structure",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-23",
  code,
  when: "Conectividade em que as uniões precisam ser desfeitas na ordem inversa. O uso típico é a conectividade offline com remoção de arestas: cada aresta vive num intervalo de tempo, entra nos nós de uma segment tree sobre as consultas e é desfeita ao sair do nó.",
  whenNot:
    "Se nada precisa ser desfeito, use `dsu`: a compressão de caminho deixa cada operação quase O(1). Rollback não remove uma aresta qualquer, só as últimas; remoção online de arestas pede outra estrutura.",
  io: "Entrada: `n` elementos de 0 a `n - 1`; pares `(a, b)` para unir.\nSaída: `unite` devolve se uniu; `find`, `same`, `size(v)` e `count()` respondem sobre o estado atual.\nBordas: `snapshot()` devolve quantas uniões foram feitas; `rollback(s)` aceita só um `s` obtido antes e ainda não desfeito.\nEfeitos: cada união bem-sucedida empilha um registro; `rollback` desempilha.",
  complexity: {
    time: "O(log n) por `find` e `unite`; O(1) por união desfeita",
    memory: "O(n) mais um registro por união ativa",
  },
  example: { title: "Unir, desfazer e conferir os tamanhos", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "A floresta antes do rollback",
      caption:
        "unite(0, 1) é anterior ao snapshot; unite(2, 3) e unite(1, 3) vêm depois. rollback(s) solta a raiz 2 de 0 e depois o 3 de 2, sempre da união mais recente para a mais antiga.",
      diagram: {
        type: "tree",
        nodes: [
          { id: "0", label: "0 (size 4)" },
          { id: "1", label: "1", parent: "0", side: "left" },
          { id: "2", label: "2", parent: "0", side: "right" },
          { id: "3", label: "3", parent: "2", side: "right" },
        ],
      },
    },
  ],
  pitfalls: [
    "rollback não volta ao estado certo → compressão de caminho muda pais que o histórico não guarda → não comprima o caminho no `find`",
    "uniões de um ramo vazam para o irmão na segment tree no tempo → faltou o `rollback` ao sair do nó → guarde `snapshot()` na entrada e volte na saída",
    "contagem de componentes errada depois de voltar → contador próprio não desfeito → use `count()`, que o `rollback` restaura",
  ],
  verify: "https://judge.yosupo.jp/problem/dynamic_graph_vertex_add_component_sum",
  stress: "structures/dsu-rollback.cpp",
};
