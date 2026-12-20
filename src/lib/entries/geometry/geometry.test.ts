import { describe, expect, it } from "vitest";
import { libraryEntries } from "../../entries";

const group = libraryEntries.filter((e) => e.group === "geometry");
const entry = (id: string) => group.find((e) => e.id === id);
const code = (id: string) => entry(id)?.code ?? "";
const example = (id: string) => entry(id)?.example.code ?? "";

describe("library geometry", () => {
  it("geometry holds the three imported entries in order", () => {
    expect(group.map((e) => [e.id, e.archetype, e.origin])).toEqual([
      ["point", "math", "geometry/point.cpp"],
      ["convex-hull", "algorithm", "geometry/convex-hull.cpp"],
      ["polygon-area", "math", "geometry/polygon-area.cpp"],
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
});
