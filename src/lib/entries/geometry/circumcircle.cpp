// SPDX-License-Identifier: MIT
// Title: Circumcircle
// Description: Center and radius of the circle through the three vertices of a triangle.
// Usage:
//   Point<double> o = circumcenter(a, b, c);   // a, b, c not collinear
//   double r = circumradius(a, b, c);
// Complexity: O(1).
// Requires: geometry/point
template <class T> Point<double> circumcenter(Point<T> a, Point<T> b, Point<T> c) {
    // with a as the origin, the center p solves 2 u.p = |u|^2 and 2 v.p = |v|^2
    Point<double> o(a), u = Point<double>(b) - o, v = Point<double>(c) - o;
    Point<double> w = u * v.dist2() - v * u.dist2();
    return o + w.perp() / (2 * u.cross(v));
}

template <class T> double circumradius(Point<T> a, Point<T> b, Point<T> c) {
    return (circumcenter(a, b, c) - Point<double>(a)).dist();
}
