// SPDX-License-Identifier: MIT
// Title: Point in convex polygon
// Description: Locates a point against a convex polygon by binary search: inside, border or outside.
// Usage:
//   int s = pointInConvex(poly, p);   // 1 inside, 0 on the border, -1 outside
//   poly: vector<Point<T>>, strictly convex, counterclockwise, no collinear vertices
//   empty polygon: -1;  one or two vertices: 0 on the point or segment, -1 elsewhere
//   integer T: exact for |coordinates| <= 1e9
// Complexity: O(log n) per query.
// Requires: geometry/point
template <class T> int pointInConvex(const vector<Point<T>> &poly, Point<T> p) {
    int n = (int)poly.size();
    if (n == 0) return -1;
    Point<T> o = poly[0];
    if (n < 3) {
        Point<T> b = poly[n - 1];
        return sgn(p.cross(o, b)) == 0 && sgn((o - p).dot(b - p)) <= 0 ? 0 : -1;
    }
    int first = sgn(o.cross(poly[1], p)), last = sgn(o.cross(poly[n - 1], p));
    if (first < 0 || last > 0) return -1;  // outside the angle of the fan at o
    int lo = 1, hi = n - 1;                // p is between the rays o->poly[lo] and o->poly[hi]
    while (hi - lo > 1) {
        int mid = (lo + hi) / 2;
        (sgn(o.cross(poly[mid], p)) >= 0 ? lo : hi) = mid;
    }
    int side = sgn(poly[lo].cross(poly[hi], p));
    if (side <= 0) return side;
    // the first and last edges of the fan are also edges of the polygon
    return (lo == 1 && first == 0) || (hi == n - 1 && last == 0) ? 0 : 1;
}
