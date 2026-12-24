// SPDX-License-Identifier: MIT
// Title: Circle and polygon common area
// Description: Area shared by a disc and a simple polygon, as a signed sum of sectors and triangles.
// Usage:
//   double s = circlePolygonArea(c, r, poly);   // c: centre, r >= 0: radius
//   poly: vector<Point<T>>, vertices in order (either orientation, first not repeated at the end)
//   the result is never negative; empty polygon, one or two vertices or r = 0 give 0
// Complexity: O(n).
// Requires: geometry/point
template <class T> double circlePolygonArea(Point<T> c, double r, const vector<Point<T>> &poly) {
    using P = Point<double>;
    // signed area of the sector of the disc from the direction of u to the direction of v
    auto sector = [&](P u, P v) { return r * r / 2 * atan2(u.cross(v), u.dot(v)); };
    double total = 0;
    for (int i = 0, n = (int)poly.size(); i < n; i++) {
        // disc with the triangle (c, a, b), with c moved to the origin
        P a(poly[i] - c), b(poly[(i + 1) % n] - c), d = b - a;
        // |a + d t| = r  <=>  qa t^2 + 2 qb t + qc = 0
        double qa = d.dot(d), qb = a.dot(d), qc = a.dot(a) - r * r, disc = qb * qb - qa * qc;
        double s = 1, e = 0;  // the part [s, e] of the edge inside the disc
        if (disc > 0) {
            s = max(0.0, (-qb - sqrt(disc)) / qa);
            e = min(1.0, (-qb + sqrt(disc)) / qa);
        }
        if (s >= e) {
            total += sector(a, b);
            continue;
        }
        P p = a + d * s, q = a + d * e;
        total += p.cross(q) / 2;
        // only the pieces outside the disc: a zero vector here would have no direction
        if (s > 0) total += sector(a, p);
        if (e < 1) total += sector(q, b);
    }
    return abs(total);
}
