import { describe, expect, it } from "vitest";
import { layoutDiagram } from "../../../ref/visualLayout";
import { libraryEntries } from "../../entries";

const group = libraryEntries.filter((e) => e.group === "geometry");
const entry = (id: string) => group.find((e) => e.id === id);
const code = (id: string) => entry(id)?.code ?? "";
const example = (id: string) => entry(id)?.example.code ?? "";
const textOf = (id: string) => {
  const found = entry(id);
  return [found?.when, found?.whenNot, found?.io, ...(found?.pitfalls ?? [])].join("\n");
};

const EXTRA = [
  [
    "segment-intersection",
    [
      "bool segmentsIntersect(Point<T> a, Point<T> b, Point<T> c, Point<T> d)",
      "vector<Point<double>> segmentIntersection(Point<T> a, Point<T> b, Point<T> c, Point<T> d)",
    ],
    ["segmentsIntersect(", "segmentIntersection("],
  ],
  [
    "point-in-polygon",
    ["int pointInPolygon(const vector<Point<T>> &poly, Point<T> p)"],
    ["pointInPolygon("],
  ],
  [
    "closest-pair",
    ["tuple<long long, int, int> closestPair(const vector<Point<T>> &ps)"],
    ["closestPair("],
  ],
] as const;

const POLYGONS = [
  [
    "polygon-cut",
    "vector<Point<double>> polygonCut(const vector<Point<T>> &poly, Point<T> a, Point<T> b)",
    "polygonCut(",
  ],
  [
    "polygon-center",
    "Point<double> polygonCentroid(const vector<Point<T>> &poly)",
    "polygonCentroid(",
  ],
  [
    "point-in-convex",
    "int pointInConvex(const vector<Point<T>> &poly, Point<T> p)",
    "pointInConvex(",
  ],
  [
    "hull-diameter",
    "tuple<T, int, int> hullDiameter(const vector<Point<T>> &hull)",
    "hullDiameter(",
  ],
  [
    "circle-polygon-area",
    "double circlePolygonArea(Point<T> c, double r, const vector<Point<T>> &poly)",
    "circlePolygonArea(",
  ],
] as const;

const POLYGON_TEXT = [
  ["polygon-cut", /esquerda/i],
  ["polygon-cut", /a → b/],
  ["polygon-cut", /não[ -]convexo/i],
  ["polygon-cut", /degenerad/i],
  ["polygon-cut", /reais|ponto flutuante|double/i],
  ["polygon-cut", /halfplane-intersection/],
  ["polygon-center", /média dos vértices/i],
  ["polygon-center", /área (zero|nula)/i],
  ["polygon-center", /longe da origem/i],
  ["point-in-convex", /leque/i],
  ["point-in-convex", /arestas do leque/i],
  ["point-in-convex", /(2|dois) vértices/i],
  ["point-in-convex", /point-in-polygon/],
  ["hull-diameter", /casco/i],
  ["hull-diameter", /paralel/i],
  ["hull-diameter", /(2|dois) pontos/i],
  ["hull-diameter", /closest-pair/],
  ["circle-polygon-area", /sinal/i],
  ["circle-polygon-area", /setor/i],
  ["circle-polygon-area", /raio (0|zero|nulo)/i],
  ["circle-polygon-area", /centro (está |fica )?fora/i],
  ["circle-polygon-area", /circle-circle/],
] as const;

const LINES = [
  [
    "line-distance",
    [
      "double lineDistance(Point<T> a, Point<T> b, Point<T> p)",
      "double segmentDistance(Point<T> a, Point<T> b, Point<T> p)",
      "double segmentsDistance(Point<T> a, Point<T> b, Point<T> c, Point<T> d)",
      "int sideOf(Point<T> a, Point<T> b, Point<T> p, double eps)",
    ],
    ["lineDistance(", "segmentDistance(", "segmentsDistance(", "sideOf("],
  ],
  [
    "line-intersection",
    ["pair<int, Point<double>> lineIntersection(Point<T> a, Point<T> b, Point<T> c, Point<T> d)"],
    ["lineIntersection("],
  ],
  [
    "line-projection",
    [
      "Point<double> project(Point<T> a, Point<T> b, Point<T> p)",
      "Point<double> reflect(Point<T> a, Point<T> b, Point<T> p)",
    ],
    ["project(", "reflect("],
  ],
  [
    "linear-transformation",
    [
      "Point<double> linearTransformation(Point<T> p0, Point<T> p1, Point<T> q0, Point<T> q1, Point<T> r)",
    ],
    ["linearTransformation("],
  ],
  [
    "angle-sort",
    ["bool angleLess(Point<T> a, Point<T> b)", "void angleSort(vector<Point<T>> &ps)"],
    ["angleSort("],
  ],
] as const;

const LINE_TEXT = [
  ["line-distance", /\breta\b/i],
  ["line-distance", /segmento/i],
  ["line-distance", /a ==? b/],
  ["line-distance", /quadrad/i],
  ["line-distance", /(tolerância|eps)[^.\n]*distância/i],
  ["line-intersection", /quase (exatamente )?paralel|paralelas quase/i],
  ["line-intersection", /(não|nem)[^.\n]*inteir/i],
  ["line-intersection", /segment-intersection/],
  ["line-projection", /a (≠|!=) b/],
  ["line-projection", /fora do segmento/i],
  ["line-projection", /(normaliz|divid|divisão)[^.\n]*(fim|final)/i],
  ["linear-transformation", /semelhança/i],
  ["linear-transformation", /(sem|não)[^.\n]*(reflex|reflet|espelh)/i],
  ["linear-transformation", /p0 (≠|!=) p1/],
  ["linear-transformation", /complexo/i],
  ["angle-sort", /(metade|semiplano)[^\n]*produto vetorial/i],
  ["angle-sort", /vetor (zero|nulo)/i],
  ["angle-sort", /mesma direção/i],
  ["angle-sort", /dois ponteiros/i],
] as const;

const CIRCLES = [
  [
    "circumcircle",
    [
      "Point<double> circumcenter(Point<T> a, Point<T> b, Point<T> c)",
      "double circumradius(Point<T> a, Point<T> b, Point<T> c)",
    ],
    ["circumcenter(", "circumradius("],
  ],
  [
    "enclosing-circle",
    ["pair<Point<double>, double> enclosingCircle(const vector<Point<T>> &ps)"],
    ["enclosingCircle("],
  ],
  [
    "circle-line",
    ["vector<Point<double>> circleLine(Point<T> c, double r, Point<T> a, Point<T> b)"],
    ["circleLine("],
  ],
  [
    "circle-circle",
    [
      "vector<Point<double>> circleCircle(Point<T> c1, double r1, Point<T> c2, double r2)",
      "double circleOverlapArea(Point<T> c1, double r1, Point<T> c2, double r2)",
    ],
    ["circleCircle(", "circleOverlapArea("],
  ],
  [
    "circle-tangents",
    [
      "vector<pair<Point<double>, Point<double>>> circleTangents(Point<T> c1, double r1, Point<T> c2, double r2, bool inner)",
    ],
    ["circleTangents("],
  ],
] as const;

const CIRCLE_TEXT = [
  ["circumcircle", /colinear/i],
  ["circumcircle", /obtus[^\n]*fora/i],
  ["circumcircle", /precisão[^\n]*fino|fino[^\n]*precisão/i],
  ["enclosing-circle", /seed fixa/i],
  ["enclosing-circle", /repetid/i],
  ["enclosing-circle", /colinear/i],
  ["enclosing-circle", /vazi[^\n]*(−|-)1/i],
  ["circle-line", /tangen[^\n]*toler|toler[^\n]*tangen/i],
  ["circle-line", /(não|e não)[^.\n]*segmento/i],
  ["circle-line", /a (≠|!=) b/],
  ["circle-circle", /infinitos pontos/i],
  ["circle-circle", /por dentro/i],
  ["circle-circle", /por fora/i],
  ["circle-circle", /dentro do outro/i],
  ["circle-tangents", /externas/i],
  ["circle-tangents", /internas/i],
  ["circle-tangents", /se tocam/i],
  ["circle-tangents", /centros iguais/i],
] as const;

const CONVEX = [
  [
    "halfplane-intersection",
    [
      "vector<Point<double>> halfplaneIntersection(const vector<pair<Point<T>, Point<T>>> &hs, double b)",
    ],
    ["halfplaneIntersection("],
  ],
  [
    "minkowski-sum",
    ["vector<Point<T>> minkowskiSum(const vector<Point<T>> &a, const vector<Point<T>> &b)"],
    ["minkowskiSum("],
  ],
  [
    "line-hull-intersection",
    [
      "template <class T> struct LineHull",
      "int extreme(Point<T> dir) const",
      "vector<pair<int, int>> intersect(Point<T> a, Point<T> b) const",
    ],
    ["LineHull", ".extreme(", ".intersect("],
  ],
  [
    "polygon-union",
    ["double polygonUnionArea(const vector<vector<Point<T>>> &ps)"],
    ["polygonUnionArea("],
  ],
] as const;

const CONVEX_TEXT = [
  ["halfplane-intersection", /caixa[^\n]*ilimitad|ilimitad[^\n]*caixa/i],
  ["halfplane-intersection", /paralel[^\n]*mesmo sentido|mesmo sentido[^\n]*paralel/i],
  ["halfplane-intersection", /sentidos? opost/i],
  ["halfplane-intersection", /área zero[^\n]*vazi/i],
  ["halfplane-intersection", /círculo inscrito[^\n]*busca binária/i],
  ["minkowski-sum", /distância[^\n]*diferença/i],
  ["minkowski-sum", /menor vértice/i],
  ["minkowski-sum", /arestas paralelas/i],
  ["minkowski-sum", /um (ponto só|só ponto)/i],
  ["line-hull-intersection", /estritamente convexo/i],
  ["line-hull-intersection", /só toca[^\n]*vértice/i],
  ["line-hull-intersection", /contém uma aresta/i],
  ["line-hull-intersection", /uma reta só[^\n]*O\(n\)/i],
  ["polygon-union", /orientação/i],
  ["polygon-union", /arestas coincidentes/i],
  ["polygon-union", /rectangle-union/],
] as const;

const SWEEPS = [
  [
    "rectangle-union",
    ["__int128 rectangleUnionArea(const vector<pair<Point<T>, Point<T>>> &rs)"],
    ["rectangleUnionArea("],
  ],
  [
    "manhattan-mst",
    ["pair<long long, vector<pair<int, int>>> manhattanMst(const vector<Point<T>> &ps)"],
    ["manhattanMst("],
  ],
  [
    "kd-tree",
    [
      "template <class T> struct KdTree",
      "pair<int, long long> nearest(Point<T> p, int skip = -1) const",
    ],
    ["KdTree", ".nearest("],
  ],
  [
    "planar-faces",
    ["vector<vector<int>> planarFaces(const vector<Point<T>> &ps, const vector<vector<int>> &g)"],
    ["planarFaces("],
  ],
] as const;

const SWEEPS_TEXT = [
  ["rectangle-union", /contagem de cobertura/i],
  ["rectangle-union", /segment tree/i],
  ["rectangle-union", /(sem|não precisa)[^\n]*push/i],
  ["rectangle-union", /ret[âa]ngulos? vazios?/i],
  ["rectangle-union", /repetid/i],
  ["manhattan-mst", /4n[^\n]*candidat|candidat[^\n]*4n/i],
  ["manhattan-mst", /oito octantes/i],
  ["manhattan-mst", /pontos repetidos/i],
  ["manhattan-mst", /euclidian[^\n]*delaunay/i],
  ["kd-tree", /O\(log n\)[^\n]*esperad|esperad[^\n]*O\(log n\)/i],
  ["kd-tree", /O\(n\)[^\n]*pior caso|pior caso[^\n]*O\(n\)/i],
  ["kd-tree", /círculo/i],
  ["kd-tree", /closest-pair/],
  ["planar-faces", /ângulo/i],
  ["planar-faces", /V\s*[−-]\s*E\s*\+\s*F\s*=\s*2/],
  ["planar-faces", /desconex[^\n]*componente|componente[^\n]*desconex/i],
  ["planar-faces", /árvore[^\n]*uma (só face|face só)/i],
  ["planar-faces", /face externa[^\n]*sinal contrário/i],
] as const;

const DELAUNAY = [
  [
    "delaunay",
    [
      "vector<array<int, 3>> delaunay(const vector<Point<T>> &ps)",
      "vector<pair<int, int>> delaunayEdges(const vector<Point<T>> &ps)",
    ],
    ["delaunay(", "delaunayEdges("],
  ],
] as const;

const DELAUNAY_TEXT = [
  ["delaunay", /círculo[^\n]*(vazio|nenhum ponto)|nenhum ponto[^\n]*dentro/i],
  ["delaunay", /__int128/],
  ["delaunay", /cocircular[^\n]*mais de uma|mais de uma[^\n]*cocircular/i],
  ["delaunay", /árvore geradora[^\n]*euclidiana[^\n]*arestas/i],
] as const;

describe("library geometry", () => {
  it("geometry holds the three imported entries and then the twenty-seven own ones", () => {
    expect(group.map((e) => [e.id, e.archetype, e.origin])).toEqual([
      ["point", "math", "geometry/point.cpp"],
      ["convex-hull", "algorithm", "geometry/convex-hull.cpp"],
      ["polygon-area", "math", "geometry/polygon-area.cpp"],
      ["segment-intersection", "algorithm", "popis"],
      ["point-in-polygon", "algorithm", "popis"],
      ["closest-pair", "algorithm", "popis"],
      ["polygon-cut", "algorithm", "popis"],
      ["polygon-center", "math", "popis"],
      ["point-in-convex", "algorithm", "popis"],
      ["hull-diameter", "algorithm", "popis"],
      ["circle-polygon-area", "algorithm", "popis"],
      ["line-distance", "math", "popis"],
      ["line-intersection", "math", "popis"],
      ["line-projection", "math", "popis"],
      ["linear-transformation", "math", "popis"],
      ["angle-sort", "algorithm", "popis"],
      ["circumcircle", "math", "popis"],
      ["enclosing-circle", "algorithm", "popis"],
      ["circle-line", "math", "popis"],
      ["circle-circle", "math", "popis"],
      ["circle-tangents", "math", "popis"],
      ["halfplane-intersection", "algorithm", "popis"],
      ["minkowski-sum", "algorithm", "popis"],
      ["line-hull-intersection", "algorithm", "popis"],
      ["polygon-union", "algorithm", "popis"],
      ["rectangle-union", "algorithm", "popis"],
      ["manhattan-mst", "algorithm", "popis"],
      ["kd-tree", "structure", "popis"],
      ["planar-faces", "algorithm", "popis"],
      ["delaunay", "algorithm", "popis"],
    ]);
    expect(group.filter((e) => e.output.trim() === "")).toEqual([]);
  });

  it("point template offers the cross product and the orientation test", () => {
    expect(code("point")).toContain("template <class T> int sgn(T x)");
    expect(code("point")).toContain("template <class T> struct Point");
    expect(code("point")).toContain("T cross(Point a, Point b) const");
    expect(example("point")).toContain(".cross(");
  });

  it("convex hull template carries Point and keeps the imported signature", () => {
    const hull = code("convex-hull");

    expect(hull.indexOf("struct Point")).toBeGreaterThanOrEqual(0);
    expect(hull.indexOf("struct Point")).toBeLessThan(hull.indexOf("convexHull("));
    expect(hull).toContain(
      "vector<int> convexHull(const vector<Point<T>> &pts, bool collinear = false)",
    );
    expect(hull.split("SPDX-License-Identifier")).toHaveLength(2);
    expect(example("convex-hull")).toContain("convexHull(");
    expect(example("convex-hull")).not.toContain("struct Point");
  });

  it("polygon area template carries Point and keeps the imported signature", () => {
    const area = code("polygon-area");

    expect(area.indexOf("struct Point")).toBeGreaterThanOrEqual(0);
    expect(area.indexOf("struct Point")).toBeLessThan(area.indexOf("polyArea2("));
    expect(area).toContain("T polyArea2(const vector<Point<T>> &p)");
    expect(area.split("SPDX-License-Identifier")).toHaveLength(2);
    expect(example("polygon-area")).toContain("polyArea2(");
    expect(example("polygon-area")).not.toContain("struct Point");
  });

  it.each(EXTRA)("T168 AC-1 entry %s defines its template", (id, signatures, calls) => {
    const own = code(id);

    for (const signature of signatures) {
      expect(own).toContain(signature);
      expect(own.indexOf("struct Point")).toBeGreaterThanOrEqual(0);
      expect(own.indexOf("struct Point")).toBeLessThan(own.indexOf(signature));
    }
    expect(own.split("SPDX-License-Identifier")).toHaveLength(2);
    for (const call of calls) expect(example(id)).toContain(call);
    expect(example(id)).not.toContain("struct Point");
  });

  it.each(EXTRA)("T168 AC-2 entry %s has a visual that fits 390 px", (id) => {
    const visuals = entry(id)?.visuals ?? [];

    expect(visuals.length).toBeGreaterThan(0);
    for (const block of visuals) {
      if (block.kind === "diagram") {
        expect(layoutDiagram(block.diagram).width).toBeLessThanOrEqual(390);
      }
    }
  });

  it.each(POLYGONS)("T192 AC-1 entry %s defines its template", (id, signature, call) => {
    const own = code(id);

    expect(own).toContain(signature);
    expect(own.indexOf("struct Point")).toBeGreaterThanOrEqual(0);
    expect(own.indexOf("struct Point")).toBeLessThan(own.indexOf(signature));
    expect(own.split("SPDX-License-Identifier")).toHaveLength(2);
    expect(example(id)).toContain(call);
    expect(example(id)).not.toContain("struct Point");
  });

  it.each(POLYGONS)("T192 AC-2 entry %s has a visual that fits 390 px", (id) => {
    const visuals = entry(id)?.visuals ?? [];

    expect(visuals.length).toBeGreaterThan(0);
    for (const block of visuals) {
      if (block.kind === "diagram") {
        expect(layoutDiagram(block.diagram).width).toBeLessThanOrEqual(390);
      }
    }
  });

  it.each(POLYGON_TEXT)("T192 AC-2 entry %s text covers %s", (id, topic) => {
    expect(textOf(id)).toMatch(topic);
  });

  it.each(LINES)("T193 AC-1 entry %s defines its template", (id, signatures, calls) => {
    const own = code(id);

    for (const signature of signatures) {
      expect(own).toContain(signature);
      expect(own.indexOf("struct Point")).toBeGreaterThanOrEqual(0);
      expect(own.indexOf("struct Point")).toBeLessThan(own.indexOf(signature));
    }
    expect(own.split("SPDX-License-Identifier")).toHaveLength(2);
    for (const call of calls) expect(example(id)).toContain(call);
    expect(example(id)).not.toContain("struct Point");
  });

  it.each(LINES)("T193 AC-2 entry %s has a visual that fits 390 px", (id) => {
    const visuals = entry(id)?.visuals ?? [];

    expect(visuals.length).toBeGreaterThan(0);
    for (const block of visuals) {
      if (block.kind === "diagram") {
        expect(layoutDiagram(block.diagram).width).toBeLessThanOrEqual(390);
      }
    }
  });

  it.each(LINE_TEXT)("T193 AC-2 entry %s text covers %s", (id, topic) => {
    expect(textOf(id)).toMatch(topic);
  });

  it.each(CIRCLES)("T194 AC-1 entry %s defines its template", (id, signatures, calls) => {
    const own = code(id);

    for (const signature of signatures) {
      expect(own).toContain(signature);
      expect(own.indexOf("struct Point")).toBeGreaterThanOrEqual(0);
      expect(own.indexOf("struct Point")).toBeLessThan(own.indexOf(signature));
    }
    expect(own.split("SPDX-License-Identifier")).toHaveLength(2);
    for (const call of calls) expect(example(id)).toContain(call);
    expect(example(id)).not.toContain("struct Point");
  });

  it.each(CIRCLES)("T194 AC-2 entry %s has a visual that fits 390 px", (id) => {
    const visuals = entry(id)?.visuals ?? [];

    expect(visuals.length).toBeGreaterThan(0);
    for (const block of visuals) {
      if (block.kind === "diagram") {
        expect(layoutDiagram(block.diagram).width).toBeLessThanOrEqual(390);
      }
    }
  });

  it.each(CIRCLE_TEXT)("T194 AC-2 entry %s text covers %s", (id, topic) => {
    expect(textOf(id)).toMatch(topic);
  });

  it.each(CONVEX)("T195 AC-1 entry %s defines its template", (id, signatures, calls) => {
    const own = code(id);

    for (const signature of signatures) {
      expect(own).toContain(signature);
      expect(own.indexOf("struct Point")).toBeGreaterThanOrEqual(0);
      expect(own.indexOf("struct Point")).toBeLessThan(own.indexOf(signature));
    }
    expect(own.split("SPDX-License-Identifier")).toHaveLength(2);
    for (const call of calls) expect(example(id)).toContain(call);
    expect(example(id)).not.toContain("struct Point");
  });

  it.each(CONVEX)("T195 AC-2 entry %s has a visual that fits 390 px", (id) => {
    const visuals = entry(id)?.visuals ?? [];

    expect(visuals.length).toBeGreaterThan(0);
    for (const block of visuals) {
      if (block.kind === "diagram") {
        expect(layoutDiagram(block.diagram).width).toBeLessThanOrEqual(390);
      }
    }
  });

  it.each(CONVEX_TEXT)("T195 AC-2 entry %s text covers %s", (id, topic) => {
    expect(textOf(id)).toMatch(topic);
  });

  it.each(SWEEPS)("T196 AC-1 entry %s defines its template", (id, signatures, calls) => {
    const own = code(id);

    for (const signature of signatures) {
      expect(own).toContain(signature);
      expect(own.indexOf("struct Point")).toBeGreaterThanOrEqual(0);
      expect(own.indexOf("struct Point")).toBeLessThan(own.indexOf(signature));
    }
    expect(own.split("SPDX-License-Identifier")).toHaveLength(2);
    for (const call of calls) expect(example(id)).toContain(call);
    expect(example(id)).not.toContain("struct Point");
  });

  it.each(SWEEPS)("T196 AC-2 entry %s has a visual that fits 390 px", (id) => {
    const visuals = entry(id)?.visuals ?? [];

    expect(visuals.length).toBeGreaterThan(0);
    for (const block of visuals) {
      if (block.kind === "diagram") {
        expect(layoutDiagram(block.diagram).width).toBeLessThanOrEqual(390);
      }
    }
  });

  it.each(SWEEPS_TEXT)("T196 AC-2 entry %s text covers %s", (id, topic) => {
    expect(textOf(id)).toMatch(topic);
  });

  it.each(DELAUNAY)("T197 AC-1 entry %s defines its template", (id, signatures, calls) => {
    const own = code(id);

    for (const signature of signatures) {
      expect(own).toContain(signature);
      expect(own.indexOf("struct Point")).toBeGreaterThanOrEqual(0);
      expect(own.indexOf("struct Point")).toBeLessThan(own.indexOf(signature));
    }
    expect(own.split("SPDX-License-Identifier")).toHaveLength(2);
    for (const call of calls) expect(example(id)).toContain(call);
    expect(example(id)).not.toContain("struct Point");
  });

  it.each(DELAUNAY)("T197 AC-2 entry %s has a visual that fits 390 px", (id) => {
    const visuals = entry(id)?.visuals ?? [];

    expect(visuals.length).toBeGreaterThan(0);
    for (const block of visuals) {
      if (block.kind === "diagram") {
        expect(layoutDiagram(block.diagram).width).toBeLessThanOrEqual(390);
      }
    }
  });

  it.each(DELAUNAY_TEXT)("T197 AC-2 entry %s text covers %s", (id, topic) => {
    expect(textOf(id)).toMatch(topic);
  });
});
