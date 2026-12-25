import type { LibraryDraft } from "../../model";
import code from "./dsu-potential.cpp?raw";
import example from "./dsu-potential.example.cpp?raw";

export const dsuPotential: LibraryDraft = {
  id: "dsu-potential",
  group: "structures",
  title: "DSU com potencial",
  archetype: "structure",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "Restrições do tipo a[v] − a[u] = w chegam aos poucos e é preciso saber se são coerentes e qual a diferença entre dois elementos: alturas relativas, pesos em uma balança, somas de prefixo conhecidas. Com `XOR = true`, resolve paridade: conferir se um grafo continua bipartido a cada aresta.",
  whenNot:
    "Se só importa quem está conectado a quem, sem pesos, use `dsu`. Se as restrições precisam ser removidas, a compressão de caminho atrapalha: veja `dsu-rollback`.",
  io: "Entrada: `n` elementos de 0 a `n - 1`; restrições `(u, v, w)`, que impõem a[v] − a[u] = w (com `XOR = true`, a[v] XOR a[u] = w).\nSaída: `unite` devolve se a restrição é coerente; `diff(u, v)` devolve a[v] − a[u] em um `optional<long long>`.\nBordas: `diff` é vazio se `u` e `v` estão desconexos; `unite(u, u, w)` só é aceito com `w = 0`.\nEfeitos: uma restrição contraditória devolve falso e não muda nada; `find` comprime o caminho.",
  complexity: {
    time: "O(log n) amortizado por operação",
    memory: "O(n)",
  },
  example: {
    title: "Alturas relativas e um ciclo ímpar recusado",
    code: example,
  },
  visuals: [
    {
      kind: "diagram",
      title: "Cada nó guarda a diferença até o pai",
      caption:
        "Com a[1] − a[0] = 5 e a[2] − a[1] = −3, o nó 1 guarda +5 e o nó 2 guarda +2 em relação à raiz 0. A diferença entre dois nós da mesma árvore é a subtração dos valores até a raiz.",
      diagram: {
        type: "tree",
        nodes: [
          {
            id: "0",
            label: "0 (raiz)",
          },
          {
            id: "1",
            label: "1: +5",
            parent: "0",
            side: "left",
          },
          {
            id: "2",
            label: "2: +2",
            parent: "0",
            side: "right",
          },
        ],
      },
    },
  ],
  pitfalls: [
    "respostas com sinal trocado → `unite(u, v, w)` impõe a[v] − a[u] = w, não a[u] − a[v] → confira o sentido ao ler a entrada",
    "bipartição aceita ciclo ímpar → usou o modo de soma → declare `PotentialDsu<true>` e una cada aresta com `w = 1`",
    "diferença estoura → soma de muitos pesos grandes ao longo do caminho → garanta que n · max|w| cabe em `long long`",
  ],
  verify: "https://judge.yosupo.jp/problem/unionfind_with_potential",
  stress: "structures/dsu-potential.cpp",
};
