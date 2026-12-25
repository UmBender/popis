import type { LibraryDraft } from "../../model";
import code from "./offline-deletions.cpp?raw";
import example from "./offline-deletions.example.cpp?raw";

export const offlineDeletions: LibraryDraft = {
  id: "offline-deletions",
  group: "techniques",
  title: "Remoção offline (divisão no tempo)",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "Há inserções, remoções e consultas, todas conhecidas de antemão, e a estrutura só sabe inserir e desfazer a última inserção. É a divisão e conquista no tempo: cada elemento vale num intervalo de eventos, guardado numa árvore de segmentos percorrida em profundidade. O caso clássico é conectividade com remoção de arestas, com a `dsu-rollback`.",
  whenNot:
    "Se as consultas chegam uma a uma (online), é preciso uma estrutura dinâmica de verdade. Se não há remoção, insira direto. Se as remoções saem na ordem inversa das inserções, basta desfazer.",
  io: "Entrada: `events`, pares `(tipo, x)`: `'+'` insere `x`, `'-'` remove uma cópia de `x` e `'?'` consulta; `add(x)`, `undo()` e `query(i)`.\nSaída: nenhuma; as respostas saem de `query(i)`, com `i` o índice do evento, em ordem crescente.\nBordas: elemento repetido conta como multiconjunto; `'-'` sem cópia não faz nada.\nEfeitos: no fim, todo `add` foi desfeito.",
  complexity: { time: "O(q log q) chamadas de add e undo", memory: "O(q log q)" },
  example: { title: "Conectividade com remoção de arestas", code: example },
  visuals: [
    {
      kind: "steps",
      title: "Onde cada aresta é guardada",
      caption:
        "Sete eventos. Cada aresta vale num intervalo semiaberto e é inserida uma vez em cada nó que o cobre; ao sair do nó, é desfeita.",
      columns: ["aresta", "vale nos eventos", "nós da árvore"],
      rows: [
        { cells: ["0-1", "[0, 3)", "[0, 3)"] },
        { cells: ["1-2", "[1, 7)", "[1, 3) e [3, 7)"] },
        { cells: ["0-2", "[5, 7)", "[5, 7)"] },
      ],
    },
  ],
  pitfalls: [
    "união desfeita a mais → `unite` de vértices já ligados não grava nada, como numa aresta repetida → guarde um `snapshot` por `add` e volte a ele no `undo`",
    "remoção sem efeito → a aresta entrou como `(u, v)` e saiu como `(v, u)` → normalize para `u < v` antes de montar os eventos",
    "tempo estourado → a estrutura usa compressão de caminho, que não se desfaz barato → use união por tamanho sem compressão",
    "estado vazando entre consultas → `undo` não restaura tudo que `add` mudou, como o contador de componentes → grave e restaure cada campo alterado",
  ],
  stress: "techniques/offline-deletions.cpp",
};
