import { describe, expect, it } from "vitest";
import { layoutDiagram } from "../../../ref/visualLayout";
import { libraryEntries } from "../../entries";

const group = libraryEntries.filter((e) => e.group === "geometry");
const entry = (id: string) => group.find((e) => e.id === id);
const code = (id: string) => entry(id)?.code ?? "";
const example = (id: string) => entry(id)?.example.code ?? "";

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

describe("library geometry", () => {
  it("geometry holds the three imported entries and then the three own ones", () => {
    expect(group.map((e) => [e.id, e.archetype, e.origin])).toEqual([
      ["point", "math", "geometry/point.cpp"],
      ["convex-hull", "algorithm", "geometry/convex-hull.cpp"],
      ["polygon-area", "math", "geometry/polygon-area.cpp"],
      ["segment-intersection", "algorithm", "popis"],
      ["point-in-polygon", "algorithm", "popis"],
      ["closest-pair", "algorithm", "popis"],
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
});
