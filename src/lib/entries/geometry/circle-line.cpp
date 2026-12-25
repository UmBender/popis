// SPDX-License-Identifier: MIT
// Title: Circle and line
// Description: The 0, 1 or 2 points of an infinite line on a circle.
// Usage:
//   vector<Point<double>> ps = circleLine(c, r, a, b);   // line ab, a != b, r >= 0
//   two points come in the direction a -> b
//   tangent when |distance - r| <= 1e-9 * max(1, r): one point
// Complexity: O(1).
// Requires: geometry/point
template <class T> vector<Point<double>> circleLine(Point<T> c, double r, Point<T> a, Point<T> b) {
    using P = Point<double>;
    P o(c), u(a), d = P(b) - u;
    P foot = u + d * ((o - u).dot(d) / d.dist2());
    double len = d.dist(), h = fabs(d.cross(o - u)) / len, tol = 1e-9 * max(1.0, r);
    if (h > r + tol) return {};
    if (h >= r - tol) return {foot};
    P half = d * (sqrt((r - h) * (r + h)) / len);
    return {foot - half, foot + half};
}
