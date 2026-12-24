import type { LibraryDraft } from "../../model";
import code from "./min-mean-cycle.cpp?raw";
import example from "./min-mean-cycle.example.cpp?raw";

export const minMeanCycle: LibraryDraft = {
  id: "min-mean-cycle",
  group: "graphs",
  title: "Ciclo de média mínima (Karp)",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "O ciclo dirigido em que o peso total dividido pela quantidade de arestas é o menor: custo por passo num processo que repete.",
  whenNot:
    "Só quer saber se há ciclo negativo: use `bellman-ford`. Com `n` na casa de 10⁵, a tabela não cabe.",
  io: "Entrada: `n` e as arestas dirigidas `(u, v, peso)`; laços e arestas paralelas valem. Requer `n · |peso| ≤ 10¹⁸`.\nSaída: a menor média como fração reduzida `{p, q}`, com `q > 0`; a média zero é `{0, 1}`.\nBordas: vazio se o grafo é acíclico; grafo desconexo funciona, porque o passeio começa em qualquer vértice.\nEfeitos: não altera as arestas.",
  complexity: {
    time: "O(n · (n + m)), que é O(n · m) quando m ≥ n",
    memory: "memória O(n²), dentro de O(n · m) quando m ≥ n",
  },
  example: { title: "Dois ciclos e um grafo acíclico", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "Grafo do exemplo",
      caption: "0 → 1 → 4 → 0 tem média 9/3 = 3. O ciclo 1 → 2 → 3 → 1 tem média 5/3, a menor.",
      diagram: {
        type: "graph",
        nodes: [
          { id: "0", label: "0", x: 0, y: 0 },
          { id: "1", label: "1", x: 1, y: 1 },
          { id: "2", label: "2", x: 2, y: 0 },
          { id: "3", label: "3", x: 2, y: 2 },
          { id: "4", label: "4", x: 0, y: 2 },
        ],
        edges: [
          { from: "0", to: "1", label: "4", directed: true },
          { from: "1", to: "4", label: "1", directed: true },
          { from: "4", to: "0", label: "4", directed: true },
          { from: "1", to: "2", label: "1", tone: "correct", directed: true },
          { from: "2", to: "3", label: "2", tone: "correct", directed: true },
          { from: "3", to: "1", label: "2", tone: "correct", directed: true },
        ],
      },
    },
  ],
  pitfalls: [
    "ciclo de outra componente ignorado → o passeio partiu de um vértice só → comece com custo zero em todos",
    "resposta errada por arredondamento → médias comparadas em `double` → compare as frações em `__int128`",
    "memória estoura → a tabela guarda um valor por comprimento e vértice → confira `n²` antes de usar",
  ],
  stress: "graphs/min-mean-cycle.cpp",
};
