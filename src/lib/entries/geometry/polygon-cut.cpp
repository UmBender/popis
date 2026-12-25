// SPDX-License-Identifier: MIT
// Title: Polygon cut
// Description: The part of a polygon on the left side of an oriented line, border included.
// Usage:
//   vector<Point<double>> q = polygonCut(poly, a, b);   // keeps the side left of a -> b, a != b
//   poly: vector<Point<T>>, vertices in order (either orientation, first not repeated at the end);
//   the result keeps that orientation and may repeat or align vertices; empty if nothing is left
//   convex poly: the result is one convex polygon; otherwise separate parts come joined by
//   degenerate edges along the line (the area is still right)
//   integer T: the side of each vertex is exact, the crossing points are rounded
// Complexity: O(n).
// Requires: geometry/point
template <class T> vector<Point<double>> polygonCut(const vector<Point<T>> &poly, Point<T> a, Point<T> b) {
    vector<Point<double>> out;
    for (int i = 0, n = (int)poly.size(); i < n; i++) {
        Point<T> p = poly[i], q = poly[(i + 1) % n];
        T s = a.cross(b, p), t = a.cross(b, q);  // > 0: left of the line
        if (sgn(s) >= 0) out.push_back(Point<double>(p));
        if (sgn(s) * sgn(t) < 0) {
            Point<double> u(p), v(q);
            out.push_back(u + (v - u) * ((double)s / ((double)s - (double)t)));
        }
    }
    return out;
}
