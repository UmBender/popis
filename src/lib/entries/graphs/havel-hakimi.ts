import type { LibraryDraft } from "../../model";
import code from "./havel-hakimi.cpp?raw";
import example from "./havel-hakimi.example.cpp?raw";

export const havelHakimi: LibraryDraft = {
  id: "havel-hakimi",
  group: "graphs",
  title: "Grafo por sequência de graus (Havel-Hakimi)",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-25",
  code,
  when: "Construir um grafo simples em que o vértice `i` tem grau `deg[i]`, ou dizer que não existe.",
  whenNot:
    "Se só importa a existência, o teste de Erdős–Gallai responde sem montar arestas; o grafo devolvido pode não ser conexo.",
  io: "Entrada: os graus, um por vértice.\nSaída: as arestas; vazio (`nullopt`) se a sequência não é gráfica.\nBordas: grau negativo devolve `nullopt`; sequência vazia ou só de zeros devolve uma lista sem arestas.\nEfeitos: não altera a entrada.",
  complexity: { time: "O((V + E) log V)", memory: "O(V + E)" },
  example: { title: "Uma sequência gráfica e uma que não é", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "Grafo montado para 3 2 2 2 1",
      caption: "Cada passo liga o vértice de maior grau restante aos seguintes em grau.",
      diagram: {
        type: "graph",
        nodes: [
          { id: "0", label: "0", x: 1, y: 0, note: "g = 3" },
          { id: "1", label: "1", x: 3, y: 1, note: "g = 2" },
          { id: "2", label: "2", x: 2, y: 2, note: "g = 2" },
          { id: "3", label: "3", x: 0, y: 2, note: "g = 2" },
          { id: "4", label: "4", x: 0, y: 1, note: "g = 1" },
        ],
        edges: [
          { from: "0", to: "1" },
          { from: "0", to: "2" },
          { from: "0", to: "3" },
          { from: "1", to: "2" },
          { from: "3", to: "4" },
        ],
      },
    },
  ],
  pitfalls: [
    "`nullopt` com soma ímpar → cada aresta conta 2 graus → confira a soma na entrada",
    "`nullopt` com um grau maior que `n − 1` → não há vizinhos distintos suficientes → o grafo é simples, sem laços nem paralelas",
    "saída diferente da esperada pelo enunciado → o grafo não é único → o juiz precisa aceitar qualquer um",
    "grafo desconexo quando se pedia conexo → o algoritmo não garante conexidade → troque arestas entre componentes",
  ],
  stress: "graphs/havel-hakimi.cpp",
};
