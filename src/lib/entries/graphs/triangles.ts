import type { LibraryDraft } from "../../model";
import code from "./triangles.cpp?raw";
import example from "./triangles.example.cpp?raw";

export const triangles: LibraryDraft = {
  id: "triangles",
  group: "graphs",
  title: "Triângulos",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "Contar ou visitar os triângulos de um grafo esparso, com `m` na casa de 10⁵.",
  whenNot:
    "Grafo denso com `n` pequeno: interseção de `bitset` por aresta é mais simples. Ciclos maiores pedem outra técnica.",
  io: "Entrada: listas de adjacência de um grafo simples e não dirigido, e uma função `f(u, v, w)`.\nSaída: uma chamada por triângulo; a ordem das chamadas e a dos três vértices são livres.\nBordas: grafo sem triângulos não chama `f`. A contagem passa de 32 bits: some em `long long`.\nEfeitos: não altera `g`.",
  complexity: { time: "O(n + m √m)", memory: "O(n + m)" },
  example: { title: "Dois triângulos com uma aresta comum", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "Grafo do exemplo",
      caption: "Os triângulos 0 1 2 e 0 2 3 dividem a aresta 0–2. A aresta 3–4 não fecha nenhum.",
      diagram: {
        type: "graph",
        nodes: [
          { id: "0", label: "0", x: 1, y: 0 },
          { id: "1", label: "1", x: 0, y: 1 },
          { id: "2", label: "2", x: 1, y: 2 },
          { id: "3", label: "3", x: 2, y: 1 },
          { id: "4", label: "4", x: 3, y: 1 },
        ],
        edges: [
          { from: "0", to: "1", tone: "correct" },
          { from: "1", to: "2", tone: "correct" },
          { from: "0", to: "2", tone: "correct" },
          { from: "0", to: "3" },
          { from: "2", to: "3" },
          { from: "3", to: "4" },
        ],
      },
    },
  ],
  pitfalls: [
    "cada triângulo contado várias vezes → as arestas ficaram nos dois sentidos → oriente do grau menor para o maior, com o índice no empate: sobra um vértice com duas saídas e cada triângulo sai uma vez só",
    "tempo estoura numa estrela → o vértice de grau alto ficou com as saídas → a orientação é para o grau maior, não a partir dele",
    "contagem negativa → o total não cabe em `int` → some em `long long`",
  ],
  stress: "graphs/triangles.cpp",
};
