import type { LibraryDraft } from "../../model";
import own from "./delaunay.cpp?raw";
import example from "./delaunay.example.cpp?raw";
import { withPoint } from "../with-point";

const code = withPoint(own);

export const delaunayEntry: LibraryDraft = {
  id: "delaunay",
  group: "geometry",
  title: "Triangulação de Delaunay",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-25",
  code,
  when: "Ligar cada ponto aos vizinhos naturais: par mais próximo de cada ponto, árvore geradora euclidiana ou diagrama de Voronoi.",
  whenNot:
    "Para só o par mais próximo use `closest-pair`; para a distância de Manhattan, `manhattan-mst`.",
  io: "Entrada: `vector<Point<T>>` de pontos inteiros distintos, que não é alterado; |coordenada| até 5e8.\nSaída: `delaunay` dá os triângulos anti-horários, por índice, em qualquer ordem; `delaunayEdges` dá cada aresta uma vez, com u < v.\nBordas: n < 3 ou todos colineares não têm triângulo, mas as arestas ainda ligam os vizinhos na reta.\nEfeitos: nenhum. O círculo de cada triângulo fica vazio: nenhum ponto da entrada cai estritamente dentro dele. A árvore geradora mínima euclidiana está entre as arestas, então basta um Kruskal sobre elas. Com quatro pontos cocirculares há mais de uma triangulação válida, e sai uma delas.",
  complexity: { time: "O(n log n)", memory: "O(n)" },
  example: { title: "Quatro cantos e um ponto dentro", code: example },
  visuals: [
    {
      kind: "steps",
      title: "Junção das metades de (0,0) (4,0) (5,4) (0,3) (2,1)",
      caption:
        "Por x, a metade esquerda tem os índices 0 e 3, a direita 4, 1 e 2. A aresta de base sobe e fecha um triângulo por vez.",
      columns: ["passo", "arestas novas", "triângulo"],
      rows: [
        { cells: ["esquerda", "0–3", "—"] },
        { cells: ["direita", "4–1 1–2 2–4", "124"] },
        { cells: ["base", "0–1", "—"] },
        { cells: ["sobe", "0–4", "014"] },
        { cells: ["sobe", "3–4", "043"] },
        { cells: ["sobe", "3–2", "234"] },
      ],
    },
  ],
  pitfalls: [
    "triangulação errada com coordenadas grandes → o teste do círculo é de grau 4 e estoura o `long long` → faça a conta em `__int128`",
    "resultado sem sentido → ponto repetido quebra a junção → remova os repetidos antes",
    "resposta difere da esperada → pontos cocirculares admitem mais de uma triangulação → compare uma propriedade, não a lista",
    "nenhum triângulo com pontos numa reta → não há face → use `delaunayEdges`, que liga os vizinhos",
  ],
  stress: "geometry/delaunay.cpp",
};
