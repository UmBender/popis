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

describe("library geometry", () => {
  it("geometry holds the three imported entries and then the thirteen own ones", () => {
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
});
