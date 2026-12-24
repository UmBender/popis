// SPDX-License-Identifier: MIT
// Title: Hull diameter
// Description: The two farthest vertices of a convex polygon, with rotating calipers.
// Usage:
//   auto [d2, i, j] = hullDiameter(hull);   // d2 = squared distance, i <= j indices into hull
//   hull: vector<Point<T>>, at least one point, counterclockwise, no collinear vertices
//   one point: {0, 0, 0};  for a point cloud, build the convex hull first
//   integer T: exact (long long for |coordinates| <= 1e9)
// Complexity: O(n).
// Requires: geometry/point
template <class T> tuple<T, int, int> hullDiameter(const vector<Point<T>> &hull) {
    int n = (int)hull.size();
    tuple<T, int, int> best{0, 0, 0};
    for (int i = 0, j = 1 % n; i < n; i++) {
        Point<T> a = hull[i], b = hull[(i + 1) % n];
        // the vertex farthest from the line of the edge a -> b only moves forward
        while (a.cross(b, hull[(j + 1) % n]) > a.cross(b, hull[j])) j = (j + 1) % n;
        // with a parallel edge on the far side, j + 1 is as far from the line as j
        for (int u : {i, (i + 1) % n})
            for (int v : {j, (j + 1) % n}) {
                T d = (hull[u] - hull[v]).dist2();
                if (d > get<0>(best)) best = {d, min(u, v), max(u, v)};
            }
    }
    return best;
}
