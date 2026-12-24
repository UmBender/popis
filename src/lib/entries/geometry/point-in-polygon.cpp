// SPDX-License-Identifier: MIT
// Title: Point in polygon
// Description: Locates a point against a simple polygon: inside, on the border or outside.
// Usage:
//   int s = pointInPolygon(poly, p);   // 1 inside, 0 on the border, -1 outside
//   poly: vector<Point<T>>, vertices in order (either orientation, first not repeated at the end)
//   empty polygon: -1;  one or two vertices: 0 on the point or segment, -1 elsewhere
//   integer T: exact for |coordinates| <= 1e9
// Complexity: O(n) per query.
// Requires: geometry/point
template <class T> int pointInPolygon(const vector<Point<T>> &poly, Point<T> p) {
    int n = (int)poly.size(), side = -1;
    for (int i = 0; i < n; i++) {
        Point<T> a = poly[i], b = poly[(i + 1) % n];
        if (a.y > b.y) swap(a, b);  // the edge now goes upwards
        int turn = sgn(p.cross(a, b));
        if (turn == 0 && sgn((a - p).dot(b - p)) <= 0) return 0;
        // the ray from p to the right crosses the edge; [a.y, b.y) counts a vertex only once
        if (a.y <= p.y && p.y < b.y && turn > 0) side = -side;
    }
    return side;
}
