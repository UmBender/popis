// SPDX-License-Identifier: MIT
// Title: 3D convex hull
// Description: triangular faces of the convex hull of integer 3D points, incrementally, with exact predicates.
// Usage:
//   vector<Point3<long long>> ps;       // integer T, |coordinate| <= 1e9
//   auto faces = hull3d(ps);            // array<int, 3> indices into ps, counterclockwise seen from outside
//   // empty when all points are coplanar (or there are fewer than 4)
//   // coplanar points of one face give several triangles; repeated points are used once
// Complexity: O(n^2) time and memory.
template <class T>
vector<array<int, 3>> hull3d(const vector<Point3<T>> &ps) {
    static_assert(is_integral_v<T>);
    using P = Point3<__int128>;
    int n = ps.size();
    vector<P> p;
    for (auto &q : ps) p.push_back({q.x, q.y, q.z});
    // positive when p[i] is strictly outside the face
    auto side = [&](const array<int, 3> &f, int i) {
        return p[f[0]].normal(p[f[1]], p[f[2]]).dot(p[i] - p[f[0]]);
    };
    // four points that are not coplanar: a distinct one, then off the line, then off the plane
    int b = -1, c = -1, d = -1;
    for (int i = 1; i < n && d < 0; i++) {
        if (b < 0) {
            if (p[i] != p[0]) b = i;
        } else if (c < 0) {
            if (p[0].normal(p[b], p[i]) != P{}) c = i;
        } else if (side({0, b, c}, i) != 0) {
            d = i;
        }
    }
    if (d < 0) return {};
    if (side({0, b, c}, d) > 0) swap(b, c);
    vector<array<int, 3>> faces{{0, b, c}, {0, d, b}, {b, d, c}, {c, d, 0}};
    vector<vector<int>> seen(n, vector<int>(n, -1)); // seen[u][v] == i: edge u -> v is visible from i
    for (int i = 0; i < n; i++) {
        vector<array<int, 3>> kept, visible;
        for (auto &f : faces) (side(f, i) > 0 ? visible : kept).push_back(f);
        for (auto [u, v, w] : visible) seen[u][v] = seen[v][w] = seen[w][u] = i;
        // join the new point to the horizon: visible edges whose twin stays
        for (auto &f : visible)
            for (int k = 0; k < 3; k++) {
                int u = f[k], v = f[(k + 1) % 3];
                if (seen[v][u] != i) kept.push_back({u, v, i});
            }
        faces = kept;
    }
    return faces;
}
