import type { LibraryDraft } from "../../model";
import own from "./manhattan-mst.cpp?raw";
import example from "./manhattan-mst.example.cpp?raw";
import { withPoint } from "../with-point";

const code = withPoint(own);

export const manhattanMstEntry: LibraryDraft = {
  id: "manhattan-mst",
  group: "geometry",
  title: "Árvore geradora de Manhattan",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-25",
  code,
  when: "Ligar todos os pontos com o menor total de distâncias |dx| + |dy|, quando as n² arestas não cabem.",
  whenNot:
    "Para a distância euclidiana use `delaunay`; com poucos milhares de pontos, Prim em O(n²) é mais curto.",
  io: "Entrada: `vector<Point<T>>` inteiros, que não é alterado; |coordenada| até 1e9.\nSaída: o peso total em `long long` e as n − 1 arestas, por índices.\nBordas: n ≤ 1 dá `{0, {}}`; pontos repetidos se ligam com peso 0.\nEfeitos: nenhum. Bastam no máximo 4n arestas candidatas: o vizinho mais próximo em cada um dos oito octantes, e os opostos repetem a aresta.",
  complexity: { time: "O(n log n)", memory: "O(n)" },
  example: { title: "Cinco pontos, um deles repetido", code: example },
  visuals: [
    {
      kind: "steps",
      title: "Kruskal sobre as candidatas de (0,0) (3,1) (4,4) (0,5) (3,1)",
      caption: "As candidatas entram por peso; as que fecham ciclo são puladas.",
      columns: ["aresta", "peso", "total"],
      rows: [
        { cells: ["1–4", "0", "0"] },
        { cells: ["0–1", "4", "4"] },
        { cells: ["1–2", "4", "8"] },
        { cells: ["0–3", "5", "13"] },
      ],
    },
  ],
  pitfalls: [
    "peso errado com coordenadas grandes → distância até 4e9 estoura o `int` → some em `long long`",
    "árvore incompleta → olhar só quatro direções não basta → cubra os oito octantes com as quatro trocas",
    "pontos repetidos ficam soltos → o octante exclui o próprio ponto por coordenada → inclua a borda e exclua só o índice",
    "usada com distância euclidiana → os octantes só valem para |dx| + |dy| → troque por `delaunay`",
  ],
  stress: "geometry/manhattan-mst.cpp",
};
