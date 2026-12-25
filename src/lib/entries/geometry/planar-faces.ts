import type { LibraryDraft } from "../../model";
import own from "./planar-faces.cpp?raw";
import example from "./planar-faces.example.cpp?raw";
import { withPoint } from "../with-point";

const code = withPoint(own);

export const planarFacesEntry: LibraryDraft = {
  id: "planar-faces",
  group: "geometry",
  title: "Faces de um grafo planar",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-25",
  code,
  when: "Recuperar os polígonos de um desenho sem cruzamentos: regiões de um mapa, células de uma triangulação, o grafo dual.",
  whenNot:
    "Se as arestas se cruzam, parta-as antes nas interseções; para um único polígono não há o que procurar.",
  io: "Entrada: posições e listas de adjacência (cada aresta nas duas), em qualquer ordem; o grafo é simples e conexo.\nSaída: cada face como ciclo de vértices; cada meia-aresta aparece uma vez.\nBordas: n = 0 dá `{}`, n = 1 dá `{{0}}`; faces internas anti-horárias; a face externa tem área com sinal contrário (≤ 0).\nEfeitos: nenhum; as listas são ordenadas numa cópia, por ângulo em volta de cada vértice.",
  complexity: { time: "O((V + E) log V)", memory: "O(V + E)" },
  example: { title: "Quadrado com uma diagonal e uma folha", code: example },
  visuals: [
    {
      kind: "steps",
      title: "Contorno que começa na aresta 0→1",
      caption:
        "Em cada vértice, a próxima aresta é a primeira no sentido horário a partir da volta.",
      columns: ["chegou de → em", "vizinhos por ângulo", "segue para"],
      rows: [
        { cells: ["0 → 1", "2, 0", "2"] },
        { cells: ["1 → 2", "4, 3, 0, 1", "0"] },
        { cells: ["2 → 0", "1, 2, 3", "1 (fecha)"] },
      ],
    },
  ],
  pitfalls: [
    "faces repetidas ou faltando → vizinhos fora de ordem → ordene por ângulo com comparação exata",
    "a conta V − E + F = 2 falha → grafo desconexo dá um contorno externo por parte → trate cada componente separado",
    "esperava várias faces numa árvore → sem ciclo, o contorno é um só → árvore tem uma face só, de área zero",
    "soma de áreas dá zero → a face externa tem área com sinal contrário → descarte as faces de área ≤ 0",
  ],
  stress: "geometry/planar-faces.cpp",
};
