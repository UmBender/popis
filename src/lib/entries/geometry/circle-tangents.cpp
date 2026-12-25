// SPDX-License-Identifier: MIT
// Title: Common tangents of two circles
// Description: Tangency points of the outer or inner common tangents; a zero radius is a point.
// Usage:
//   auto ts = circleTangents(c1, r1, c2, r2, inner);   // 0, 1 or 2 pairs
//   each pair is (point on circle 1, point on circle 2); the line through them is the tangent
//   circles that touch give one pair with two equal points: the tangent is perpendicular to c1 c2
//   r2 = 0: the tangents from the point c2 (ask with one value of inner only)
//   equal centers give nothing
// Complexity: O(1).
// Requires: geometry/point
template <class T> vector<pair<Point<double>, Point<double>>> circleTangents(Point<T> c1, double r1, Point<T> c2, double r2, bool inner) {
    using P = Point<double>;
    P a(c1), b(c2), v = b - a;
    // unit normal n of the tangent: n.v = r1 - s, and the points are a + n r1 and b + n s
    double s = inner ? -r2 : r2, dr = r1 - s, d2 = v.dist2(), h2 = d2 - dr * dr;
    double tol = 1e-9 * max({1.0, d2, dr * dr});
    if (d2 == 0 || h2 < -tol) return {};
    double h = h2 > tol ? sqrt(h2) : 0;
    vector<pair<P, P>> out;
    for (double side : {1.0, -1.0}) {
        P n = (v * dr + v.perp() * (h * side)) / d2;
        out.push_back({a + n * r1, b + n * s});
        if (h == 0) break;
    }
    return out;
}
