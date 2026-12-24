import type { LibraryDraft } from "../../model";
import own from "./polygon-cut.cpp?raw";
import example from "./polygon-cut.example.cpp?raw";
import { withPoint } from "../with-point";

const code = withPoint(own);

export const polygonCut: LibraryDraft = {
  id: "polygon-cut",
  group: "geometry",
  title: "Corte de polígono",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "Ficar só com a parte de um polígono que está de um lado de uma reta: o lado à esquerda de a → b, com a borda.",
  whenNot:
    "Muitos cortes seguidos para interseção de semiplanos: use `halfplane-intersection`, que ordena as retas e não paga O(n) por corte.",
  io: "Entrada: `poly` com os vértices em ordem, sem repetir o primeiro no fim, e dois pontos distintos `a` e `b` da reta. A ordem de `a` e `b` escolhe o lado: fica o que está à esquerda de quem anda de `a` para `b`.\nSaída: os vértices da parte que sobra, em coordenadas reais (`double`), no mesmo sentido da entrada.\nBordas: polígono convexo dá um só polígono; não convexo pode dar partes separadas ligadas por arestas degeneradas sobre a reta; nada à esquerda dá vazio.\nEfeitos: nenhum.",
  complexity: { time: "O(n)", memory: "O(n)" },
  example: { title: "Os dois lados de um quadrado cortado em x = 1", code: example },
  visuals: [
    {
      kind: "steps",
      title: "Quadrado cortado por a → b = (1,0) → (1,1)",
      caption: "Ficam os vértices com x ≤ 1 e entram os dois cruzamentos.",
      columns: ["aresta p → q", "lado de p", "sai"],
      rows: [
        { cells: ["(0,0) → (4,0)", "esquerda", "(0,0), (1,0)"] },
        { cells: ["(4,0) → (4,4)", "direita", "—"] },
        { cells: ["(4,4) → (0,4)", "direita", "(1,4)"] },
        { cells: ["(0,4) → (0,0)", "esquerda", "(0,4)"] },
      ],
    },
  ],
  pitfalls: [
    "sobra o lado errado → `a` e `b` trocados → o lado mantido é o esquerdo de quem vai de `a` para `b`",
    "coordenadas erradas nos cruzamentos → pontos novos quase nunca são inteiros → guarde o resultado em ponto flutuante (`double`)",
    "vértices repetidos ou alinhados na saída → a reta passa por um vértice ou o polígono não é convexo → não conte com vértices distintos",
    "`a` igual a `b` → não há reta e tudo é mantido → passe dois pontos distintos",
  ],
  stress: "geometry/polygon-cut.cpp",
};
