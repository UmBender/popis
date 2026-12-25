// SPDX-License-Identifier: MIT
// Title: Faces of a planar graph
// Description: Boundary of every face of a connected simple planar graph drawn without crossings.
// Usage:
//   auto faces = planarFaces(ps, g);   // g: adjacency lists (each edge in both), any order
//   each face is a vertex cycle; inner faces are counterclockwise, the outer one has area <= 0
//   bridges and leaves repeat vertices;  n = 0 gives {}, n = 1 gives {{0}}
//   distinct points with integer |x|, |y| <= 1e9
// Complexity: O((V + E) log V).
// Requires: geometry/point
template <class T>
vector<vector<int>> planarFaces(const vector<Point<T>> &ps, const vector<vector<int>> &g) {
    static_assert(is_integral_v<T>);
    int n = (int)ps.size();
    if (n == 1) return {{0}};
    // is a before b, counterclockwise around v, starting from the positive x axis?
    auto before = [&](int v, int a, int b) {
        long long ax = (long long)ps[a].x - ps[v].x, ay = (long long)ps[a].y - ps[v].y;
        long long bx = (long long)ps[b].x - ps[v].x, by = (long long)ps[b].y - ps[v].y;
        bool lowA = ay < 0 || (ay == 0 && ax < 0), lowB = by < 0 || (by == 0 && bx < 0);
        if (lowA != lowB) return lowB;
        return ax * by > ay * bx;
    };
    vector<vector<int>> adj = g, faces;
    vector<vector<bool>> used(n);
    for (int v = 0; v < n; v++) {
        sort(adj[v].begin(), adj[v].end(), [&](int a, int b) { return before(v, a, b); });
        used[v].assign(adj[v].size(), false);
    }
    for (int s = 0; s < n; s++) {
        for (int k = 0; k < (int)adj[s].size(); k++) {
            if (used[s][k]) continue;
            vector<int> face;
            for (int u = s, i = k; !used[u][i];) {
                used[u][i] = true;
                face.push_back(u);
                int v = adj[u][i];
                auto back = lower_bound(adj[v].begin(), adj[v].end(), u,
                                        [&](int a, int b) { return before(v, a, b); });
                int deg = (int)adj[v].size();
                // the next edge is the first one clockwise from v -> u
                i = (int(back - adj[v].begin()) + deg - 1) % deg;
                u = v;
            }
            faces.push_back(face);
        }
    }
    return faces;
}
