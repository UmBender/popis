// SPDX-License-Identifier: MIT
// Title: Polygon centroid
// Description: Centre of mass of a simple polygon of non-zero area (uniform density).
// Usage:
//   Point<double> g = polygonCentroid(poly);
//   poly: vector<Point<T>>, vertices in order (either orientation, first not repeated at the end)
//   the area must not be zero (empty, one or two vertices, all collinear: invalid call)
//   integer T: coordinates are taken relative to poly[0] exactly, then computed in double
// Complexity: O(n).
// Requires: geometry/point
template <class T> Point<double> polygonCentroid(const vector<Point<T>> &poly) {
    Point<double> sum;
    double area = 0;  // twice the signed area
    for (int i = 1; i + 1 < (int)poly.size(); i++) {
        // signed triangle (poly[0], poly[i], poly[i+1]), seen from poly[0]
        Point<double> u(poly[i] - poly[0]), v(poly[i + 1] - poly[0]);
        double w = u.cross(v);
        sum += (u + v) * w;
        area += w;
    }
    return Point<double>(poly[0]) + sum / (3 * area);
}
