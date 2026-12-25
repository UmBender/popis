// SPDX-License-Identifier: MIT
// Title: Projection and reflection
// Description: Foot of the perpendicular from a point to a line, and the mirror image of the point.
// Usage:
//   Point<double> f = project(a, b, p);   // closest point of the line ab to p, a != b
//   Point<double> m = reflect(a, b, p);   // p mirrored across the line ab
// Complexity: O(1).
// Requires: geometry/point
template <class T> Point<double> project(Point<T> a, Point<T> b, Point<T> p) {
    Point<double> u(a), d(b - a);
    // the single division comes last
    return u + d * (double((p - a).dot(b - a)) / double((b - a).dist2()));
}

template <class T> Point<double> reflect(Point<T> a, Point<T> b, Point<T> p) {
    // the foot is the midpoint of p and its image
    return project(a, b, p) * 2 - Point<double>(p);
}
