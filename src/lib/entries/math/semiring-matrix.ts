import type { LibraryDraft } from "../../model";
import code from "./semiring-matrix.cpp?raw";
import example from "./semiring-matrix.example.cpp?raw";

export const semiringMatrix: LibraryDraft = {
  id: "semiring-matrix",
  group: "math",
  title: "Matriz sobre semianel",
  archetype: "math",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "Caminho mais curto ou mais longo com exatamente `k` arestas (min-plus, max-plus) e alcançabilidade em `k` passos (booleano), com `n` pequeno e `k` enorme.",
  whenNot:
    "Com anel comum (soma e produto, inclusive modular), use `matrix`. Caminho mais curto sem limite de arestas: Dijkstra ou Floyd-Warshall.",
  io: "Entrada: tipo `T`, funções `add` e `mul`, os neutros `zero` e `one`, e a matriz por `[i][j]`.\nSaída: `*`, `pow(e)` com `e >= 0` e `identity(k)`.\nBordas: em min-plus o zero é infinito e `mul` não pode somar com ele, senão estoura; `pow(0)` é a identidade.\nEfeitos: cada operação devolve uma matriz nova.",
  complexity: { time: "O(n m k) por produto, O(n³ log e) por potência", memory: "O(n m)" },
  example: { title: "Caminhos com exatamente k arestas", code: example },
  visuals: [
    {
      kind: "steps",
      title: "Os três semianéis",
      caption: "Mudam só as operações e os neutros; o produto e a potência são os mesmos.",
      columns: ["semianel", "add, mul", "zero, one"],
      rows: [
        { cells: ["min-plus", "min, +", "∞, 0"] },
        { cells: ["max-plus", "max, +", "−∞, 0"] },
        { cells: ["booleano", "ou, e", "0, 1"] },
      ],
    },
  ],
  pitfalls: [
    "distâncias negativas enormes → somar ao infinito de min-plus pode estourar → em `mul`, devolva infinito se um lado for infinito",
    "diagonal errada → `identity` com 1 e 0 comuns → passe o `one` do semianel (0 em min-plus)",
    'caminho com menos arestas que `k` não aparece → a potência conta exatamente `k` arestas → ponha laços de custo `one` para "até `k`"',
  ],
  verify: "https://cses.fi/problemset/task/1724",
  stress: "math/semiring-matrix.cpp",
};
