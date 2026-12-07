import type { KactlEntryNote } from "./index";

/** Portuguese notes and visuals for KACTL geometry entries. */
export const GEOMETRY_NOTES: Readonly<Record<string, KactlEntryNote>> = {
  "geometry/point": {
    when: "Base obrigatória para praticamente qualquer problema de geometria 2D no KACTL: soma, produto escalar, vetorial (cross), rotação e ângulo.",
    explain:
      "Template Point<T> com operadores vetoriais, dot(), cross() (que indica orientação e dobro da área do triângulo) e perp().",
    pitfalls: [
      "Prefira `long long` ou `double` como T; evite `int`, pois cross/dist2 multiplicam coordenadas e dão overflow fácil.",
      "unit() e normal() dividem por dist(): não chame em vetor nulo (0, 0) e evite com Point<ll>.",
    ],
    visuals: [
      {
        kind: "annotated",
        title: "Orientação via produto vetorial cross(a, b)",
        lang: "cpp",
        rows: [
          {
            code: "p.cross(a, b) > 0",
            note: "Curva à esquerda (anti-horário) ao ir de p -> a -> b.",
          },
          { code: "p.cross(a, b) == 0", note: "Pontos p, a e b são colineares." },
          { code: "p.cross(a, b) < 0", note: "Curva à direita (horário)." },
        ],
      },
    ],
  },
  "geometry/convexhull": {
    when: "Calcular o fecho convexo (convex hull) mínimo de um conjunto de pontos em O(N log N).",
    explain:
      "Ordena os pontos lexicograficamente e constrói as cadeias inferior e superior pelo algoritmo de Andrew (monotone chain), descartando curvas não estritamente à esquerda.",
    pitfalls: [
      "Pontos colineares na borda entre dois vértices do fecho são removidos; se precisar deles, ajuste o teste de cross <= 0 para < 0.",
      "Para entrada com pontos duplicados, convexHull remove duplicatas automaticamente.",
    ],
  },
  "geometry/lineintersection": {
    when: "Encontrar o ponto de interseção de duas retas infinitas definidas por (s1, e1) e (s2, e2), detectando retas paralelas e coincidentes.",
    explain:
      "Calcula os determinantes dos vetores diretores via cross(): retorna {1, ponto} se única, {0, (0,0)} se paralelas distintas e {-1, (0,0)} se coincidentes.",
    pitfalls: [
      "Com Point<ll>, se a interseção não for inteira haverá truncamento na divisão; use Point<double> quando precisar de coordenadas fracionárias.",
      "Os produtos intermediários multiplicam 3 coordenadas (~maxCoord³): atenção a overflow em 64 bits se coordenadas passarem de 10^6.",
    ],
  },
  "geometry/polygonarea": {
    when: "Calcular a área de um polígono simples (convexo ou côncavo) dado pela sequência de vértices em O(N).",
    explain:
      "Aplica a fórmula do cadarço (shoelace): soma v[i].cross(v[i+1]) ao longo da fronteira e retorna o dobro da área com sinal.",
    pitfalls: [
      "O retorno é 2 * área (com sinal): divida por 2.0 ao exibir em ponto flutuante ou use abs() se a orientação não for garantida.",
      "Vértices em ordem horária produzem valor negativo.",
    ],
  },
};
