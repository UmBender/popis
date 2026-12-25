// SPDX-License-Identifier: MIT
// Title: Line intersection
// Description: Where two infinite lines meet: one point, none (parallel) or the same line.
// Usage:
//   auto [code, p] = lineIntersection(a, b, c, d);   // lines ab and cd, a != b, c != d
//   code 1: they meet at p;  0: parallel and apart;  -1: same line (p is meaningless)
//   integer T: the code is exact for |coordinates| <= 1e9; floating T uses sgn's EPS
// Complexity: O(1).
// Requires: geometry/point
template <class T> pair<int, Point<double>> lineIntersection(Point<T> a, Point<T> b, Point<T> c, Point<T> d) {
    T den = (b - a).cross(d - c);
    if (sgn(den) == 0) return {sgn(a.cross(b, c)) == 0 ? -1 : 0, {}};
    // the point is a + (b - a) * t, with t = cross(c, d, a) / den
    Point<double> u(a), v(b);
    return {1, u + (v - u) * (double(c.cross(d, a)) / double(den))};
}
