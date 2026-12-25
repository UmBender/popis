import type { LibraryDraft } from "../../model";
import code from "./tree-isomorphism.cpp?raw";
import example from "./tree-isomorphism.example.cpp?raw";

export const treeIsomorphism: LibraryDraft = {
  id: "tree-isomorphism",
  group: "graphs",
  title: "Isomorfismo de árvores",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-25",
  code,
  when: "Saber se duas árvores têm a mesma forma, ou agrupar subárvores iguais.",
  whenNot:
    "Para comparar rótulos na ordem (não a forma), use `string-hashing` sobre o percurso. Em grafo qualquer não há algoritmo simples.",
  io: "Entrada: listas de adjacência não dirigidas de árvores; `classify` recebe também a raiz.\nSaída: `classify` dá a classe de cada subárvore (-1 fora do alcance da raiz), comparável entre chamadas da mesma instância; `isomorphic` compara árvores sem raiz.\nBordas: duas árvores vazias são isomorfas; classes de instâncias diferentes não se comparam.\nEfeitos: classe exata, sem hash: um `map` guarda cada lista ordenada de classes dos filhos.",
  complexity: { time: "O(n log n)", memory: "O(n)" },
  example: { title: "Duas árvores e um caminho", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "Classes de baixo para cima",
      caption:
        "O rótulo é a classe: folhas são 0; o vértice 1 tem filhos {0, 0}. Sem raiz, enraíze nos centros (podem ser dois), que sobram ao tirar as folhas em camadas.",
      diagram: {
        type: "graph",
        nodes: [
          { id: "a", label: "3", x: 1.5, y: 0, note: "0", tone: "accent" },
          { id: "b", label: "2", x: 0.5, y: 1, note: "1" },
          { id: "c", label: "1", x: 2.5, y: 1, note: "2" },
          { id: "d", label: "0", x: 0, y: 2, note: "3", tone: "correct" },
          { id: "e", label: "0", x: 1, y: 2, note: "4", tone: "correct" },
          { id: "f", label: "0", x: 2.5, y: 2, note: "5", tone: "correct" },
        ],
        edges: [
          { from: "a", to: "b" },
          { from: "a", to: "c" },
          { from: "b", to: "d" },
          { from: "b", to: "e" },
          { from: "c", to: "f" },
        ],
      },
    },
  ],
  pitfalls: [
    "árvores iguais dadas como diferentes → enraizar as duas no vértice 0 → sem raiz, enraíze nos centros",
    "falso negativo com dois centros → comparar um só de cada lado → teste os dois centros da outra árvore",
    "estouro de pilha em árvore funda → recursão → ordene por BFS e processe de trás para frente",
  ],
  verify: "https://cses.fi/problemset/task/1701",
  stress: "graphs/tree-isomorphism.cpp",
};
